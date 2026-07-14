"use server";

import { z } from "zod";

import type { Address, ExchangeRateQuote } from "@/interfaces";
import { requireAuth } from "@/lib/auth-guards";
import { resolveCheckoutPricing } from "@/lib/coupons/checkout-pricing";
import { getC2PBankByCode, getC2PProvider } from "@/lib/payments/c2p";
import { addressSchema, productToOrderSchema } from "@/lib/schemas/order.schema";
import prisma from "@/lib/prisma";
import { roundCurrency, usdToBolivares } from "@/utils";

import { createPaidOrderFromCheckout } from "./create-paid-order-from-checkout";

const c2pFormSchema = z.object({
  bankCode: z.string().regex(/^\d{4}$/, "Selecciona un banco válido"),
  phone: z
    .string()
    .trim()
    .regex(/^0(4)(12|14|16|24|26)\d{7}$/, "Ingresa un teléfono venezolano válido"),
  documentType: z.enum(["V", "E", "J", "P"]),
  documentId: z
    .string()
    .trim()
    .regex(/^\d{5,10}$/, "Ingresa un documento válido"),
  otp: z
    .string()
    .trim()
    .regex(/^\d{4,12}$/, "Ingresa la clave C2P numérica"),
});

const exchangeQuoteSchema = z.object({
  mode: z.enum(["BCV_USD", "BCV_EUR", "PARALLEL_USD"]),
  source: z.string().min(1),
  label: z.string().min(1),
  currency: z.enum(["USD", "EUR"]),
  rate: z.number().positive(),
  fetchedAt: z.string().min(1),
});

export type C2PFormInput = z.infer<typeof c2pFormSchema>;

export const chargeC2PPayment = async (
  productIds: z.infer<typeof productToOrderSchema>[],
  address: Address,
  couponCode: string | null | undefined,
  form: C2PFormInput,
  exchangeQuote: ExchangeRateQuote | null,
) => {
  const guard = await requireAuth();
  if (!guard.ok) return { ok: false, message: guard.message };

  const parsedProducts = z.array(productToOrderSchema).safeParse(productIds);
  if (!parsedProducts.success) {
    return { ok: false, message: "Datos de productos inválidos" };
  }

  const parsedAddress = addressSchema.safeParse(address);
  if (!parsedAddress.success) {
    return { ok: false, message: "Datos de dirección inválidos" };
  }

  const parsedForm = c2pFormSchema.safeParse(form);
  if (!parsedForm.success) {
    return {
      ok: false,
      message: parsedForm.error.issues[0]?.message ?? "Datos C2P inválidos",
    };
  }

  const parsedQuote = exchangeQuoteSchema.safeParse(exchangeQuote);
  if (!parsedQuote.success) {
    return {
      ok: false,
      message: "No hay tasa Bs válida para procesar Pago Móvil C2P",
    };
  }

  const bank = getC2PBankByCode(parsedForm.data.bankCode);
  if (!bank) {
    return { ok: false, message: "Banco C2P no soportado" };
  }

  const safeProductIds = parsedProducts.data;
  const safeAddress = parsedAddress.data;
  const safeForm = parsedForm.data;
  const safeQuote = parsedQuote.data;
  const normalizedCouponCode = couponCode?.trim().toUpperCase() ?? null;

  const pricing = await resolveCheckoutPricing({
    userId: guard.userId,
    items: safeProductIds,
    couponCode: normalizedCouponCode,
  });

  if (!pricing.ok) return { ok: false, message: pricing.message };

  const amountBs = usdToBolivares(pricing.summary.total, safeQuote.rate);
  const merchantTradeNo = createC2PMerchantTradeNo();
  const provider = getC2PProvider();
  const maskedPhone = maskPhone(safeForm.phone);
  const maskedDocument = `${safeForm.documentType}-${maskDocument(safeForm.documentId)}`;

  const intent = await prisma.paymentIntent.create({
    data: {
      provider: "C2P",
      method: "C2P",
      status: "PROCESSING",
      merchantTradeNo,
      currency: "VES",
      amount: amountBs,
      userId: guard.userId,
      couponCode: normalizedCouponCode,
      payload: {
        items: safeProductIds,
        address: safeAddress,
        couponCode: normalizedCouponCode,
        exchangeQuote: safeQuote,
        c2p: {
          provider: provider.name,
          bankCode: bank.code,
          bankName: bank.name,
          phone: maskedPhone,
          document: maskedDocument,
        },
      },
    },
  });

  const charge = await provider.charge({
    merchantTradeNo,
    amountBs,
    bankCode: safeForm.bankCode,
    phone: safeForm.phone,
    documentType: safeForm.documentType,
    documentId: safeForm.documentId,
    otp: safeForm.otp,
    description: `Orden tienda ${merchantTradeNo}`,
  });

  await prisma.paymentIntent.update({
    where: { id: intent.id },
    data: {
      status: charge.ok ? "PROCESSING" : "FAILED",
      providerOrderId: charge.providerOrderId ?? merchantTradeNo,
      providerPayload: (charge.providerPayload ?? charge) as any,
    },
  });

  if (!charge.ok || charge.status !== "APPROVED" || !charge.transactionId) {
    return {
      ok: false,
      message: charge.message ?? "Pago Móvil C2P no fue aprobado",
    };
  }

  if (roundCurrency(amountBs) !== roundCurrency(intent.amount)) {
    return { ok: false, message: "El monto Bs del pago C2P no coincide" };
  }

  return createPaidOrderFromCheckout({
    userId: guard.userId,
    productIds: safeProductIds,
    address: safeAddress,
    couponCode: normalizedCouponCode,
    paidAmount: amountBs,
    paidCurrency: "VES",
    exchangeQuote: safeQuote,
    paymentMethod: "C2P",
    paymentProvider: "C2P",
    transactionId: charge.transactionId,
    providerOrderId: charge.providerOrderId ?? merchantTradeNo,
    providerCaptureId: charge.transactionId,
    paymentIntentId: intent.id,
  });
};

const createC2PMerchantTradeNo = () =>
  `C2P${Date.now()}${Math.random().toString(36).slice(2, 8).toUpperCase()}`;

const maskPhone = (phone: string) => `${phone.slice(0, 4)}***${phone.slice(-2)}`;

const maskDocument = (documentId: string) =>
  documentId.length <= 4
    ? "****"
    : `${documentId.slice(0, 2)}***${documentId.slice(-2)}`;
