import { roundCurrency } from "@/utils";

import type { C2PProvider } from "../types";

export const mockC2PProvider: C2PProvider = {
  name: "MOCK",
  async charge(input) {
    if (input.otp !== "000000") {
      return {
        ok: false,
        status: "DECLINED",
        message: "Clave C2P invalida. En modo prueba usa 000000.",
        providerPayload: {
          provider: "MOCK",
          reason: "INVALID_OTP",
        },
      };
    }

    return {
      ok: true,
      status: "APPROVED",
      transactionId: `C2P-MOCK-${Date.now()}`,
      providerOrderId: input.merchantTradeNo,
      providerPayload: {
        provider: "MOCK",
        bankCode: input.bankCode,
        amountBs: roundCurrency(input.amountBs),
        approvedAt: new Date().toISOString(),
      },
    };
  },
};
