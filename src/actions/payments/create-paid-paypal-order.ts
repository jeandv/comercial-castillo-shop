"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import prisma from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-guards";
import { resolveCheckoutPricing } from "@/lib/coupons/checkout-pricing";
import { getExchangeRateDisplayState } from "@/lib/exchange/rates";
import { addressSchema, productToOrderSchema } from "@/lib/schemas/order.schema";
import type { Address } from "@/interfaces";
import { roundCurrency, usdToBolivares } from "@/utils";

import { sendAdminAlertEmail, sendOrderConfirmationEmail } from "../order/send-order-email";

const paypalPaymentMethodSchema = z.enum(["CARD", "PAYPAL"]);

type PaypalPaymentMethod = z.infer<typeof paypalPaymentMethodSchema>;

interface PaypalPurchaseUnit {
  amount?: {
    currency_code?: string;
    value?: string;
  };
  payments?: {
    captures?: Array<{
      id?: string;
      status?: string;
      amount?: {
        currency_code?: string;
        value?: string;
      };
      seller_receivable_breakdown?: {
        gross_amount?: {
          currency_code?: string;
          value?: string;
        };
      };
    }>;
  };
}

interface PaypalOrderStatusResponse {
  id?: string;
  status?: string;
  purchase_units?: PaypalPurchaseUnit[];
  details?: Array<{ issue?: string; description?: string }>;
  message?: string;
}

export const createPaidPayPalOrder = async (
  paypalTransactionId: string,
  productIds: z.infer<typeof productToOrderSchema>[],
  address: Address,
  paymentMethod: PaypalPaymentMethod,
  couponCode?: string | null,
) => {
  const guard = await requireAuth();
  if (!guard.ok) return { ok: false, message: guard.message };

  const parsedPaymentMethod = paypalPaymentMethodSchema.safeParse(paymentMethod);
  if (!parsedPaymentMethod.success) {
    return { ok: false, message: "Método de pago inválido" };
  }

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

  const authToken = await getPayPalBearerToken();
  if (!authToken) {
    return { ok: false, message: "No se pudo verificar el pago con PayPal" };
  }

  let paypalOrder = await capturePayPalPayment(paypalTransactionId, authToken);
  if (!paypalOrder || paypalOrder.status !== "COMPLETED") {
    const paypalError =
      paypalOrder?.details?.[0]?.description ??
      paypalOrder?.details?.[0]?.issue ??
      paypalOrder?.message;

    return {
      ok: false,
      message: paypalError
        ? `PayPal no completo el pago: ${paypalError}`
        : "El pago no fue completado en PayPal",
    };
  }

  let { purchaseUnit, capture, capturedAmount } =
    getPayPalCapturedAmount(paypalOrder);

  if (!capturedAmount) {
    const hydratedPayPalOrder = await getPayPalOrder(
      paypalTransactionId,
      authToken,
    );

    if (hydratedPayPalOrder) {
      paypalOrder = hydratedPayPalOrder;
      ({ purchaseUnit, capture, capturedAmount } =
        getPayPalCapturedAmount(hydratedPayPalOrder));
    }
  }

  const paidCurrency = capturedAmount?.currency_code;
  const paidAmount = Number(capturedAmount?.value);

  if (paidCurrency !== "USD" || !Number.isFinite(paidAmount)) {
    if (process.env.NODE_ENV === "development") {
      console.error("[createPaidPayPalOrder] invalid capture amount", {
        paidCurrency,
        paidAmount,
        paypalOrderId: paypalOrder.id,
        captureId: capture?.id,
      });
    }

    return {
      ok: false,
      message:
        paidCurrency && paidCurrency !== "USD"
          ? `PayPal completo el pago en ${paidCurrency}, pero el checkout requiere USD`
          : "PayPal no devolvió el monto confirmado del pago. Intenta nuevamente con una cuenta sandbox personal en USD.",
    };
  }

  try {
    const exchangeState = await getExchangeRateDisplayState();
    const exchangeQuote = exchangeState.quote;

    const prismaTx = await prisma.$transaction(async (tx) => {
      const existingOrder = await tx.order.findFirst({
        where: {
          OR: [
            { providerOrderId: paypalOrder.id ?? paypalTransactionId },
            { providerCaptureId: capture?.id ?? paypalTransactionId },
            { transactionId: paypalTransactionId },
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
          userId: guard.userId,
          items: safeProductIds,
          couponCode: normalizedCouponCode,
        },
        tx,
      );

      if (!pricing.ok) {
        throw new Error(pricing.message);
      }

      const expectedTotal = roundCurrency(pricing.summary.total);
      if (roundCurrency(paidAmount) !== expectedTotal) {
        throw new Error("El monto pagado no coincide con el total del checkout");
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
        }),
      );

      updatedProducts.forEach((product) => {
        if (product.inStock < 0) {
          throw new Error(`${product.title} no tiene inventario suficiente`);
        }
      });

      const order = await tx.order.create({
        data: {
          userId: guard.userId,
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
            ? usdToBolivares(pricing.summary.couponDiscountAmount, exchangeQuote.rate)
            : 0,
          couponCode: pricing.summary.appliedCoupon?.code ?? null,
          couponId: pricing.appliedCouponRecord?.id ?? null,
          couponDiscountPercentage:
            pricing.summary.appliedCoupon?.discountPercentage ?? 0,
          couponDiscountAmount: pricing.summary.couponDiscountAmount,
          isPaid: true,
          paidAt: new Date(),
          transactionId: paypalTransactionId,
          paymentMethod: parsedPaymentMethod.data,
          paymentProvider: "PAYPAL",
          paymentStatus: "PAID",
          providerOrderId: paypalOrder.id ?? paypalTransactionId,
          providerCaptureId: capture?.id ?? null,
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
            userId: guard.userId,
            orderId: order.id,
          },
        });
      }

      const user = await tx.user.findUnique({
        where: { id: guard.userId },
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
          price: prismaTx.pricingSummary!.lines[index]?.unitPrice || 0,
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

    revalidatePath(`/orders/${prismaTx.order.id}`);
    revalidatePath("/admin/orders");

    return { ok: true, orderId: prismaTx.order.id };
  } catch (error: any) {
    if (process.env.NODE_ENV === "development") {
      console.error("[createPaidPayPalOrder]", error);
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

const getPayPalBearerToken = async (): Promise<string | null> => {
  const PAYPAL_CLIENT_ID = process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID;
  const PAYPAL_SECRET = process.env.PAYPAL_SECRET;
  const oauth2Url = process.env.PAYPAL_OAUTH_URL ?? "";

  if (!PAYPAL_CLIENT_ID || !PAYPAL_SECRET || !oauth2Url) {
    return null;
  }

  const base64Token = Buffer.from(
    `${PAYPAL_CLIENT_ID}:${PAYPAL_SECRET}`,
    "utf-8",
  ).toString("base64");

  const headers = new Headers();
  headers.append("Content-Type", "application/x-www-form-urlencoded");
  headers.append("Authorization", `Basic ${base64Token}`);

  const body = new URLSearchParams();
  body.append("grant_type", "client_credentials");

  try {
    const result = await fetch(oauth2Url, {
      method: "POST",
      headers,
      body,
      cache: "no-store",
    }).then((response) => response.json());

    return result.access_token ?? null;
  } catch (error) {
    if (process.env.NODE_ENV === "development") {
      console.error("[getPayPalBearerToken]", error);
    }
    return null;
  }
};

const capturePayPalPayment = async (
  paypalTransactionId: string,
  bearerToken: string,
): Promise<PaypalOrderStatusResponse | null> => {
  const paypalOrdersUrl = process.env.PAYPAL_ORDERS_URL;
  if (!paypalOrdersUrl) return null;

  const headers = new Headers();
  headers.append("Authorization", `Bearer ${bearerToken}`);
  headers.append("Content-Type", "application/json");
  headers.append("Prefer", "return=representation");

  try {
    return await fetch(`${paypalOrdersUrl}/${paypalTransactionId}/capture`, {
      method: "POST",
      headers,
      body: "{}",
      cache: "no-store",
    }).then((response) => response.json());
  } catch (error) {
    if (process.env.NODE_ENV === "development") {
      console.error("[capturePayPalPayment]", error);
    }
    return null;
  }
};

const getPayPalOrder = async (
  paypalTransactionId: string,
  bearerToken: string,
): Promise<PaypalOrderStatusResponse | null> => {
  const paypalOrdersUrl = process.env.PAYPAL_ORDERS_URL;
  if (!paypalOrdersUrl) return null;

  const headers = new Headers();
  headers.append("Authorization", `Bearer ${bearerToken}`);
  headers.append("Content-Type", "application/json");

  try {
    return await fetch(`${paypalOrdersUrl}/${paypalTransactionId}`, {
      method: "GET",
      headers,
      cache: "no-store",
    }).then((response) => response.json());
  } catch (error) {
    if (process.env.NODE_ENV === "development") {
      console.error("[getPayPalOrder]", error);
    }
    return null;
  }
};

const getPayPalCapturedAmount = (paypalOrder: PaypalOrderStatusResponse) => {
  const purchaseUnit = paypalOrder.purchase_units?.[0];
  const capture = purchaseUnit?.payments?.captures?.find(
    (item) => item.status === "COMPLETED",
  );
  const capturedAmount =
    capture?.amount ??
    capture?.seller_receivable_breakdown?.gross_amount ??
    purchaseUnit?.amount;

  return { purchaseUnit, capture, capturedAmount };
};
