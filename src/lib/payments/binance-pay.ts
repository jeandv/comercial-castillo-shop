import crypto from "crypto";

import { env } from "@/env";

const DEFAULT_BINANCE_PAY_HOST = "https://bpay.binanceapi.com";

export interface BinancePayCreateOrderPayload {
  env: {
    terminalType: "WEB";
  };
  merchantTradeNo: string;
  orderAmount: number;
  currency: "USDT";
  description: string;
  goodsDetails: Array<{
    goodsType: "01";
    goodsCategory: "D000";
    referenceGoodsId: string;
    goodsName: string;
    goodsDetail?: string;
  }>;
  returnUrl?: string;
  cancelUrl?: string;
  webhookUrl?: string;
  supportPayCurrency: "USDT";
}

export interface BinancePayCreateOrderResponse {
  status: "SUCCESS" | "FAIL";
  code?: string;
  errorMessage?: string;
  data?: {
    prepayId: string;
    terminalType?: string;
    expireTime?: number;
    qrcodeLink?: string;
    qrContent?: string;
    checkoutUrl?: string;
    deeplink?: string;
    universalUrl?: string;
    totalFee?: string;
    currency?: string;
  };
}

export interface BinancePayQueryOrderResponse {
  status: "SUCCESS" | "FAIL";
  code?: string;
  errorMessage?: string;
  data?: {
    merchantTradeNo?: string;
    prepayId?: string;
    transactionId?: string;
    status?: "INITIAL" | "PENDING" | "PAID" | "CANCELED" | "ERROR" | "REFUNDING" | "REFUNDED" | "EXPIRED";
    currency?: string;
    totalFee?: string;
    orderAmount?: string;
    openUserId?: string;
  };
}

export const isBinancePayConfigured = () =>
  Boolean(env.BINANCE_PAY_API_KEY && env.BINANCE_PAY_SECRET_KEY);

export const createBinancePayOrder = async (
  payload: BinancePayCreateOrderPayload,
) =>
  binancePayRequest<BinancePayCreateOrderResponse>(
    "/binancepay/openapi/v2/order",
    payload,
  );

export const queryBinancePayOrder = async (merchantTradeNo: string) =>
  binancePayRequest<BinancePayQueryOrderResponse>(
    "/binancepay/openapi/v2/order/query",
    { merchantTradeNo },
  );

const binancePayRequest = async <T>(path: string, payload: unknown) => {
  if (!env.BINANCE_PAY_API_KEY || !env.BINANCE_PAY_SECRET_KEY) {
    throw new Error("Binance Pay no está configurado");
  }

  const body = JSON.stringify(payload);
  const timestamp = Date.now().toString();
  const nonce = crypto.randomBytes(16).toString("hex");
  const payloadToSign = `${timestamp}\n${nonce}\n${body}\n`;
  const signature = crypto
    .createHmac("sha512", env.BINANCE_PAY_SECRET_KEY)
    .update(payloadToSign)
    .digest("hex")
    .toUpperCase();

  const response = await fetch(
    `${env.BINANCE_PAY_API_HOST ?? DEFAULT_BINANCE_PAY_HOST}${path}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "BinancePay-Timestamp": timestamp,
        "BinancePay-Nonce": nonce,
        "BinancePay-Certificate-SN": env.BINANCE_PAY_API_KEY,
        "BinancePay-Signature": signature,
      },
      body,
      cache: "no-store",
    },
  );

  return (await response.json()) as T;
};

export const verifyBinanceWebhookSignature = ({
  timestamp,
  nonce,
  body,
  signature,
}: {
  timestamp: string;
  nonce: string;
  body: string;
  signature: string;
}) => {
  if (!env.BINANCE_PAY_WEBHOOK_PUBLIC_KEY) {
    return false;
  }

  const verifier = crypto.createVerify("RSA-SHA256");
  verifier.update(`${timestamp}\n${nonce}\n${body}\n`);
  verifier.end();

  const publicKey = env.BINANCE_PAY_WEBHOOK_PUBLIC_KEY.includes("BEGIN PUBLIC KEY")
    ? env.BINANCE_PAY_WEBHOOK_PUBLIC_KEY
    : `-----BEGIN PUBLIC KEY-----\n${env.BINANCE_PAY_WEBHOOK_PUBLIC_KEY}\n-----END PUBLIC KEY-----`;

  return verifier.verify(publicKey, signature, "base64");
};
