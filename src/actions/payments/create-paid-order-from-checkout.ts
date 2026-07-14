"use server";

import { revalidatePath } from "next/cache";
import type { PaymentMethod, PaymentProvider, Prisma } from "@prisma/client";
import { z } from "zod";

import type { Address } from "@/interfaces";
import type { ExchangeRateQuote } from "@/interfaces";
import { requireAuth } from "@/lib/auth-guards";
import { resolveCheckoutPricing } from "@/lib/coupons/checkout-pricing";
import { getExchangeRateDisplayState } from "@/lib/exchange/rates";
import prisma from "@/lib/prisma";
import { addressSchema, productToOrderSchema } from "@/lib/schemas/order.schema";
import { roundCurrency, usdToBolivares } from "@/utils";

import { sendAdminAlertEmail, sendOrderConfirmationEmail } from "../order/send-order-email";

interface CreatePaidOrderInput {
  userId: string;
  productIds: z.infer<typeof productToOrderSchema>[];
  address: Address;
  couponCode?: string | null;
  paidAmount: number;
  paidCurrency: "USD" | "USDT" | "VES";
  exchangeQuote?: ExchangeRateQuote | null;
  paymentMethod: PaymentMethod;
  paymentProvider: PaymentProvider;
  transactionId: string;
  providerOrderId?: string | null;
  providerCaptureId?: string | null;
  paymentIntentId?: string | null;
}

export const createPaidOrderFromCheckout = async ({
  userId,
  productIds,
  address,
  couponCode,
  paidAmount,
  paidCurrency,
  exchangeQuote: exchangeQuoteSnapshot,
  paymentMethod,
  paymentProvider,
  transactionId,
  providerOrderId,
  providerCaptureId,
  paymentIntentId,
}: CreatePaidOrderInput) => {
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
  const normalizedCouponCode = couponCode?.trim().toUpperCase() ?? null;

  try {
    const exchangeState = await getExchangeRateDisplayState();
    const exchangeQuote = exchangeQuoteSnapshot ?? exchangeState.quote;

    const prismaTx = await prisma.$transaction(async (tx) => {
      const existingOrder = await tx.order.findFirst({
        where: {
          OR: [
            { providerOrderId: providerOrderId ?? transactionId },
            { providerCaptureId: providerCaptureId ?? transactionId },
            { transactionId },
          ],
        },
      });

      if (existingOrder) {
        return {
          order: existingOrder,
          user: null,
          pricingSummary: null,
          alreadyProcessed: true,
        };
      }

      const pricing = await resolveCheckoutPricing(
        {
          userId,
          items: safeProductIds,
          couponCode: normalizedCouponCode,
        },
        tx,
      );

      if (!pricing.ok) throw new Error(pricing.message);

      const expectedTotal =
        paidCurrency === "VES"
          ? exchangeQuote
            ? usdToBolivares(pricing.summary.total, exchangeQuote.rate)
            : null
          : roundCurrency(pricing.summary.total);

      if (expectedTotal === null) {
        throw new Error("No hay tasa Bs disponible para validar el pago C2P");
      }

      if (roundCurrency(paidAmount) !== expectedTotal) {
        throw new Error(
          `El monto pagado en ${paidCurrency} no coincide con el total del checkout`,
        );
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

      const updatedProducts = await Promise.all(
        products.map((product) => {
          const productQuantity = safeProductIds
            .filter((item) => item.productId === product.id)
            .reduce((acc, item) => item.quantity + acc, 0);

          if (productQuantity === 0) throw new Error("PRODUCT_NO_QUANTITY");

          return tx.product.update({
            where: { id: product.id },
            data: {
              inStock: {
                decrement: productQuantity,
              },
            },
          });
        }),
      );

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
          isPaid: true,
          paidAt: new Date(),
          transactionId,
          paymentMethod,
          paymentProvider,
          paymentStatus: "PAID",
          providerOrderId: providerOrderId ?? transactionId,
          providerCaptureId: providerCaptureId ?? null,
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
      await tx.orderAddress.create({
        data: {
          ...restAddress,
          countryId: country,
          orderId: order.id,
          shippingMethod,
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

      if (paymentIntentId) {
        await tx.paymentIntent.update({
          where: { id: paymentIntentId },
          data: {
            status: "PAID",
            paidAt: new Date(),
            orderId: order.id,
          },
        });
      }

      const user = await tx.user.findUnique({
        where: { id: userId },
        select: { email: true, name: true },
      });

      return {
        order,
        user,
        pricingSummary: pricing.summary,
        alreadyProcessed: false,
      };
    });

    if (prismaTx.alreadyProcessed) {
      return { ok: true, orderId: prismaTx.order.id };
    }

    if (prismaTx.user && prismaTx.pricingSummary) {
      await sendPaidOrderEmails({
        order: prismaTx.order,
        user: prismaTx.user,
        safeProductIds,
        safeAddress,
        pricingSummary: prismaTx.pricingSummary,
      });
    }

    revalidatePath(`/orders/${prismaTx.order.id}`);
    revalidatePath("/admin/orders");

    return { ok: true, orderId: prismaTx.order.id };
  } catch (error: any) {
    if (process.env.NODE_ENV === "development") {
      console.error("[createPaidOrderFromCheckout]", error);
    }

    const message =
      error?.message === "PRODUCT_NO_QUANTITY"
        ? "Error de cantidad en el carrito"
        : error?.message?.includes("no tiene inventario")
          ? error.message
          : typeof error?.message === "string"
            ? error.message
            : "Error al registrar la orden pagada";

    return { ok: false, message };
  }
};

export const createPaidOrderFromCheckoutForCurrentUser = async (
  input: Omit<CreatePaidOrderInput, "userId">,
) => {
  const guard = await requireAuth();
  if (!guard.ok) return { ok: false, message: guard.message };

  return createPaidOrderFromCheckout({
    ...input,
    userId: guard.userId,
  });
};

const sendPaidOrderEmails = async ({
  order,
  user,
  safeProductIds,
  safeAddress,
  pricingSummary,
}: {
  order: Prisma.OrderGetPayload<{}>;
  user: { email: string; name: string };
  safeProductIds: z.infer<typeof productToOrderSchema>[];
  safeAddress: z.infer<typeof addressSchema>;
  pricingSummary: Awaited<ReturnType<typeof resolveCheckoutPricing>> extends {
    ok: true;
    summary: infer Summary;
  }
    ? Summary
    : any;
}) => {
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
      price: pricingSummary.lines[index]?.unitPrice || 0,
      variantOptions: item.variantOptions,
    };
  });

  await Promise.allSettled([
    sendOrderConfirmationEmail(
      user.email,
      user.name,
      order.id,
      pricingSummary.subTotal,
      pricingSummary.tax,
      pricingSummary.total,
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
      pricingSummary.appliedCoupon,
      {
        subTotalBs: order.subTotalBs,
        taxBs: order.taxBs,
        totalBs: order.totalBs,
        couponDiscountAmountBs: order.couponDiscountAmountBs,
        exchangeRateSource: order.exchangeRateSource,
        exchangeRateValue: order.exchangeRateValue,
      },
    ),
    sendAdminAlertEmail({
      orderId: order.id,
      subTotal: pricingSummary.subTotal,
      subTotalBs: order.subTotalBs,
      tax: pricingSummary.tax,
      taxBs: order.taxBs,
      total: pricingSummary.total,
      totalBs: order.totalBs,
      exchangeRateSource: order.exchangeRateSource,
      exchangeRateValue: order.exchangeRateValue,
      itemsInOrder: pricingSummary.itemsInOrder,
      couponDiscountAmount: pricingSummary.couponDiscountAmount,
      couponDiscountAmountBs: order.couponDiscountAmountBs,
      couponCode: pricingSummary.appliedCoupon?.code,
      items: orderItemsList,
      customer: {
        firstName: safeAddress.firstName,
        lastName: safeAddress.lastName,
        email: user.email,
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
};
