import { NextResponse } from "next/server";

import { finalizeBinancePayIntent } from "@/actions/payments/binance-pay";
import { verifyBinanceWebhookSignature } from "@/lib/payments/binance-pay";

export async function POST(request: Request) {
  const body = await request.text();
  const timestamp = request.headers.get("binancepay-timestamp") ?? "";
  const nonce = request.headers.get("binancepay-nonce") ?? "";
  const signature = request.headers.get("binancepay-signature") ?? "";

  if (
    !verifyBinanceWebhookSignature({
      timestamp,
      nonce,
      body,
      signature,
    })
  ) {
    return NextResponse.json({ returnCode: "FAIL" }, { status: 401 });
  }

  const payload = JSON.parse(body) as {
    bizStatus?: string;
    data?: string | Record<string, unknown>;
  };

  if (payload.bizStatus !== "PAY_SUCCESS") {
    return NextResponse.json({ returnCode: "SUCCESS" });
  }

  const data =
    typeof payload.data === "string"
      ? (JSON.parse(payload.data) as Record<string, unknown>)
      : payload.data;
  const merchantTradeNo = data?.merchantTradeNo;

  if (typeof merchantTradeNo !== "string") {
    return NextResponse.json({ returnCode: "FAIL" }, { status: 400 });
  }

  const result = await finalizeBinancePayIntent(merchantTradeNo);

  return NextResponse.json({
    returnCode: result.ok ? "SUCCESS" : "FAIL",
    returnMessage: result.ok
      ? undefined
      : "message" in result
        ? result.message
        : "No se pudo finalizar el pago",
  });
}
