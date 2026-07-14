"use server";

import prisma from "@/lib/prisma";
import { z } from "zod";

import { requireAuth } from "@/lib/auth-guards";
import { resolveCheckoutPricing } from "@/lib/coupons/checkout-pricing";
import { getExchangeRateDisplayState } from "@/lib/exchange/rates";
import { addressSchema, productToOrderSchema } from "@/lib/schemas/order.schema";
import type { Address } from "@/interfaces";
import { usdToBolivares } from "@/utils";

import { sendAdminAlertEmail, sendOrderConfirmationEmail } from "./send-order-email";

export const placeOrder = async (
  productIds: z.infer<typeof productToOrderSchema>[],
  address: Address,
  couponCode?: string | null,
) => {
  const guard = await requireAuth();
  if (!guard.ok) return { ok: false, message: guard.message };
  const userId = guard.userId;

  const parsedProducts = z.array(productToOrderSchema).safeParse(productIds);
  if (!parsedProducts.success) {
    return { ok: false, message: "Datos de productos inválidos" };
  }

  const parsedAddress = addressSchema.safeParse(address);
  if (!parsedAddress.success) {
    return { ok: false, message: "Datos de dirección inválidos" };
  }

  const safeProductIds = parsedProducts.data;
  const safeAddress = parsedAddress.data;

  try {
    const exchangeState = await getExchangeRateDisplayState();
    const exchangeQuote = exchangeState.quote;

    const prismaTx = await prisma.$transaction(async (tx) => {
      const pricing = await resolveCheckoutPricing(
        {
          userId,
          items: safeProductIds,
          couponCode: couponCode?.trim().toUpperCase() ?? null,
        },
        tx,
      );

      if (!pricing.ok) {
        throw new Error(pricing.message);
      }

      const products = await tx.product.findMany({
        where: {
          id: {
            in: safeProductIds.map((item) => item.productId),
          },
        },
        select: {
          id: true,
          title: true,
          inStock: true,
          costPrice: true,
        },
      });

      const updatedProductsPromises = products.map((product) => {
        const productQuantity = safeProductIds
          .filter((item) => item.productId === product.id)
          .reduce((acc, item) => item.quantity + acc, 0);

        if (productQuantity === 0) {
          throw new Error("PRODUCT_NO_QUANTITY");
        }

        return tx.product.update({
          where: { id: product.id },
          data: {
            inStock: {
              decrement: productQuantity,
            },
          },
        });
      });

      const updatedProducts = await Promise.all(updatedProductsPromises);

      updatedProducts.forEach((product) => {
        if (product.inStock < 0) {
          throw new Error(`${product.title} no tiene inventario suficiente`);
        }
      });

      const order = await tx.order.create({
        data: {
          userId,
          itemsInOrder: pricing.summary.itemsInOrder,
          subTotal: pricing.summary.subTotal,
          tax: pricing.summary.tax,
          total: pricing.summary.total,
          exchangeRateSource: exchangeQuote?.label ?? null,
          exchangeRateCurrency: exchangeQuote?.currency ?? null,
          exchangeRateValue: exchangeQuote?.rate ?? null,
          exchangeRateFetchedAt: exchangeQuote?.fetchedAt
            ? new Date(exchangeQuote.fetchedAt)
            : null,
          subTotalBs: exchangeQuote
            ? usdToBolivares(pricing.summary.subTotal, exchangeQuote.rate)
            : null,
          taxBs: exchangeQuote
            ? usdToBolivares(pricing.summary.tax, exchangeQuote.rate)
            : null,
          totalBs: exchangeQuote
            ? usdToBolivares(pricing.summary.total, exchangeQuote.rate)
            : null,
          couponDiscountAmountBs: exchangeQuote
            ? usdToBolivares(
                pricing.summary.couponDiscountAmount,
                exchangeQuote.rate,
              )
            : 0,
          couponCode: pricing.summary.appliedCoupon?.code ?? null,
          couponId: pricing.appliedCouponRecord?.id ?? null,
          couponDiscountPercentage:
            pricing.summary.appliedCoupon?.discountPercentage ?? 0,
          couponDiscountAmount: pricing.summary.couponDiscountAmount,
          paymentMethod: "WHATSAPP",
          paymentProvider: "MANUAL",
          paymentStatus: "PENDING",
          OrderItem: {
            createMany: {
              data: safeProductIds.map((item, index) => ({
                quantity: item.quantity,
                variantOptions: item.variantOptions,
                productId: item.productId,
                price: pricing.summary.lines[index]?.unitPrice ?? 0,
                costPriceSnapshot:
                  products.find((product) => product.id === item.productId)
                    ?.costPrice ?? 0,
              })),
            },
          },
        },
      });

      const { country, shippingMethod, ...restAddress } = safeAddress;
      const orderAddress = await tx.orderAddress.create({
        data: {
          ...restAddress,
          countryId: country,
          orderId: order.id,
          shippingMethod: shippingMethod as any,
        },
      });

      if (pricing.appliedCouponRecord) {
        await tx.couponUsage.create({
          data: {
            couponId: pricing.appliedCouponRecord.id,
            userId,
            orderId: order.id,
          },
        });
      }

      const user = await tx.user.findUnique({
        where: { id: userId },
        select: { email: true, name: true },
      });

      return {
        updatedProducts,
        order,
        orderAddress,
        user,
        pricingSummary: pricing.summary,
      };
    });

    if (prismaTx.user) {
      const products = await prisma.product.findMany({
        where: {
          id: {
            in: safeProductIds.map((item) => item.productId),
          },
        },
        select: {
          id: true,
          title: true,
        },
      });

      const orderItemsList = safeProductIds.map((item, index) => {
        const productData = products.find((product) => product.id === item.productId);

        return {
          title: productData?.title || "Producto",
          quantity: item.quantity,
          price: prismaTx.pricingSummary.lines[index]?.unitPrice || 0,
          variantOptions: item.variantOptions,
        };
      });

      await Promise.allSettled([
        sendOrderConfirmationEmail(
          prismaTx.user.email,
          prismaTx.user.name,
          prismaTx.order.id,
          prismaTx.pricingSummary.subTotal,
          prismaTx.pricingSummary.tax,
          prismaTx.pricingSummary.total,
          orderItemsList,
          safeAddress.shippingMethod,
          safeAddress.lat,
          safeAddress.lng,
          {
            address: safeAddress.address,
            address2: safeAddress.address2,
            city: safeAddress.city,
            postalCode: safeAddress.postalCode,
            mrwOffice: safeAddress.mrwOffice,
          },
          prismaTx.pricingSummary.appliedCoupon,
          {
            subTotalBs: prismaTx.order.subTotalBs,
            taxBs: prismaTx.order.taxBs,
            totalBs: prismaTx.order.totalBs,
            couponDiscountAmountBs: prismaTx.order.couponDiscountAmountBs,
            exchangeRateSource: prismaTx.order.exchangeRateSource,
            exchangeRateValue: prismaTx.order.exchangeRateValue,
          },
        ),
        sendAdminAlertEmail({
          orderId: prismaTx.order.id,
          subTotal: prismaTx.pricingSummary.subTotal,
          subTotalBs: prismaTx.order.subTotalBs,
          tax: prismaTx.pricingSummary.tax,
          taxBs: prismaTx.order.taxBs,
          total: prismaTx.pricingSummary.total,
          totalBs: prismaTx.order.totalBs,
          exchangeRateSource: prismaTx.order.exchangeRateSource,
          exchangeRateValue: prismaTx.order.exchangeRateValue,
          itemsInOrder: prismaTx.pricingSummary.itemsInOrder,
          couponDiscountAmount: prismaTx.pricingSummary.couponDiscountAmount,
          couponDiscountAmountBs: prismaTx.order.couponDiscountAmountBs,
          couponCode: prismaTx.pricingSummary.appliedCoupon?.code,
          items: orderItemsList,
          customer: {
            firstName: safeAddress.firstName,
            lastName: safeAddress.lastName,
            email: prismaTx.user.email,
            phone: safeAddress.phone,
            cedula: safeAddress.cedula,
          },
          address: {
            address: safeAddress.address,
            address2: safeAddress.address2,
            city: safeAddress.city,
            countryId: safeAddress.country,
            postalCode: safeAddress.postalCode,
            mrwOffice: safeAddress.mrwOffice,
            shippingMethod: safeAddress.shippingMethod,
            lat: safeAddress.lat,
            lng: safeAddress.lng,
          },
        }),
      ]);
    }

    return {
      ok: true,
      order: prismaTx.order,
      prismaTx,
    };
  } catch (error: any) {
    if (process.env.NODE_ENV === "development") {
      console.error("[placeOrder]", error);
    }

    const message =
      error?.message === "PRODUCT_NOT_FOUND"
        ? "Uno o más productos no están disponibles"
        : error?.message === "PRODUCT_NO_QUANTITY"
          ? "Error de cantidad en el carrito"
          : error?.message?.includes("no tiene inventario")
            ? error.message
            : typeof error?.message === "string"
              ? error.message
              : "Error al procesar la orden";

    return { ok: false, message };
  }
};
