import { NextResponse } from "next/server";

import { getExchangeRateDisplayState } from "@/lib/exchange/rates";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  const state = await getExchangeRateDisplayState();

  return NextResponse.json(state, {
    headers: {
      "Cache-Control": "no-store, max-age=0",
    },
  });
}
