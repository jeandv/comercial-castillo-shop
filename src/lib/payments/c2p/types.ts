export type C2PDocumentType = "V" | "E" | "J" | "P";

export interface C2PChargeInput {
  merchantTradeNo: string;
  amountBs: number;
  bankCode: string;
  phone: string;
  documentType: C2PDocumentType;
  documentId: string;
  otp: string;
  description: string;
}

export interface C2PChargeResult {
  ok: boolean;
  status: "APPROVED" | "DECLINED" | "PENDING";
  transactionId?: string;
  providerOrderId?: string;
  providerPayload?: Record<string, unknown>;
  message?: string;
}

export interface C2PProvider {
  name: "MOCK" | "VESVANK" | "CUSTOM";
  charge(input: C2PChargeInput): Promise<C2PChargeResult>;
}
