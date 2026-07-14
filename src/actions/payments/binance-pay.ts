"use server";

import { z } from "zod";

import prisma from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-guards";
import { resolveCheckoutPricing } from "@/lib/coupons/checkout-pricing";
import {
  createBinancePayOrder,
  isBinancePayConfigured,
  queryBinancePayOrder,
} from "@/lib/payments/binance-pay";
import { addressSchema, productToOrderSchema } from "@/lib/schemas/order.schema";
import type { Address } from "@/interfaces";
import { roundCurrency } from "@/utils";
import { env } from "@/env";

import { createPaidOrderFromCheckout } from "./create-paid-order-from-checkout";

const binanceIntentPayloadSchema = z.object({
  items: z.array(productToOrderSchema),
  address: addressSchema,
  couponCode: z.string().nullable(),
});

export const createBinancePayIntent = async (
  productIds: z.infer<typeof productToOrderSchema>[],
  address: Address,
  couponCode?: string | null,
) => {
  const guard = await requireAuth();
  if (!guard.ok) return { ok: false, message: guard.message };

  if (!isBinancePayConfigured()) {
    return {
      ok: false,
      message:
        "¡Próximamente Binance Pay!",
    };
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

  const pricing = await resolveCheckoutPricing({
    userId: guard.userId,
    items: safeProductIds,
    couponCode: normalizedCouponCode,
  });

  if (!pricing.ok) return { ok: false, message: pricing.message };

  const amountUsdt = roundCurrency(pricing.summary.total);
  const merchantTradeNo = createMerchantTradeNo();
  const appUrl = env.APP_URL?.replace(/\/$/, "");

  const intent = await prisma.paymentIntent.create({
    data: {
      provider: "BINANCE",
      method: "BINANCE_PAY",
      status: "PENDING",
      merchantTradeNo,
      currency: "USDT",
      amount: amountUsdt,
      userId: guard.userId,
      couponCode: normalizedCouponCode,
      payload: {
        items: safeProductIds,
        address: safeAddress,
        couponCode: normalizedCouponCode,
      },
    },
  });

  const response = await createBinancePayOrder({
    env: { terminalType: "WEB" },
    merchantTradeNo,
    orderAmount: amountUsdt,
    currency: "USDT",
    description: `Orden tienda ${merchantTradeNo}`,
    supportPayCurrency: "USDT",
    returnUrl: appUrl ? `${appUrl}/checkout?trade=${merchantTradeNo}` : undefined,
    cancelUrl: appUrl ? `${appUrl}/checkout?trade=${merchantTradeNo}` : undefined,
    webhookUrl: appUrl ? `${appUrl}/api/payments/binance/webhook` : undefined,
    goodsDetails: safeProductIds.map((item, index) => ({
      goodsType: "01",
      goodsCategory: "D000",
      referenceGoodsId: item.productId,
      goodsName: `Producto ${index + 1}`,
      goodsDetail: `Cantidad ${item.quantity}`,
    })),
  });

  if (response.status !== "SUCCESS" || !response.data?.prepayId) {
    await prisma.paymentIntent.update({
      where: { id: intent.id },
      data: {
        status: "FAILED",
        providerPayload: response as any,
      },
    });

    return {
      ok: false,
      message:
        response.errorMessage ??
        response.code ??
        "Binance Pay no pudo crear la orden de pago",
    };
  }

  const updatedIntent = await prisma.paymentIntent.update({
    where: { id: intent.id },
    data: {
      providerOrderId: response.data.prepayId,
      checkoutUrl: response.data.checkoutUrl ?? null,
      universalUrl: response.data.universalUrl ?? null,
      qrcodeLink: response.data.qrcodeLink ?? response.data.qrContent ?? null,
      providerPayload: response as any,
    },
  });

  return {
    ok: true,
    intent: {
      id: updatedIntent.id,
      merchantTradeNo: updatedIntent.merchantTradeNo,
      amount: updatedIntent.amount,
      currency: updatedIntent.currency,
      checkoutUrl: updatedIntent.checkoutUrl,
      universalUrl: updatedIntent.universalUrl,
      qrcodeLink: updatedIntent.qrcodeLink,
      status: updatedIntent.status,
    },
  };
};

export const checkBinancePayIntentStatus = async (intentId: string) => {
  const guard = await requireAuth();
  if (!guard.ok) return { ok: false, message: guard.message };

  const intent = await prisma.paymentIntent.findUnique({
    where: { id: intentId },
  });

  if (!intent || intent.userId !== guard.userId) {
    return { ok: false, message: "Intento de pago no encontrado" };
  }

  if (intent.orderId) {
    return { ok: true, status: intent.status, orderId: intent.orderId };
  }

  const result = await finalizeBinancePayIntent(intent.merchantTradeNo);
  if (!result.ok) {
    return {
      ok: true,
      status: intent.status,
      message: "message" in result ? result.message : undefined,
    };
  }

  return { ok: true, status: "PAID", orderId: result.orderId };
};

export const finalizeBinancePayIntent = async (merchantTradeNo: string) => {
  const intent = await prisma.paymentIntent.findUnique({
    where: { merchantTradeNo },
  });

  if (!intent) return { ok: false, message: "Intento Binance Pay no existe" };
  if (intent.orderId) return { ok: true, orderId: intent.orderId };

  if (!isBinancePayConfigured()) {
    return { ok: false, message: "Binance Pay no está configurado" };
  }

  const query = await queryBinancePayOrder(merchantTradeNo);
  const binanceStatus = query.data?.status;

  await prisma.paymentIntent.update({
    where: { id: intent.id },
    data: {
      providerPayload: query as any,
      status:
        binanceStatus === "PAID"
          ? "PROCESSING"
          : binanceStatus === "CANCELED" || binanceStatus === "EXPIRED"
            ? "CANCELED"
            : intent.status,
    },
  });

  if (query.status !== "SUCCESS" || binanceStatus !== "PAID") {
    return { ok: false, message: "Pago Binance Pay aún no confirmado" };
  }

  const paidCurrency = query.data?.currency;
  const paidAmount = Number(query.data?.totalFee ?? query.data?.orderAmount);

  if (paidCurrency !== "USDT" || !Number.isFinite(paidAmount)) {
    return {
      ok: false,
      message: "Binance Pay no devolvió un pago confirmado en USDT",
    };
  }

  if (roundCurrency(paidAmount) !== roundCurrency(intent.amount)) {
    return { ok: false, message: "El monto USDT pagado no coincide" };
  }

  const parsedPayload = binanceIntentPayloadSchema.safeParse(intent.payload);
  if (!parsedPayload.success) {
    return { ok: false, message: "Payload del intento de pago inválido" };
  }

  return createPaidOrderFromCheckout({
    userId: intent.userId,
    productIds: parsedPayload.data.items,
    address: parsedPayload.data.address,
    couponCode: parsedPayload.data.couponCode,
    paidAmount,
    paidCurrency: "USDT",
    paymentMethod: "BINANCE_PAY",
    paymentProvider: "BINANCE",
    transactionId: query.data?.transactionId ?? merchantTradeNo,
    providerOrderId: query.data?.prepayId ?? intent.providerOrderId,
    providerCaptureId: query.data?.transactionId ?? null,
    paymentIntentId: intent.id,
  });
};

const createMerchantTradeNo = () =>
  `NMS${Date.now()}${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
