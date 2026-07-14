import { env } from "@/env";

import { mockC2PProvider } from "./providers/mock";
import type { C2PProvider } from "./types";

const notConfiguredProvider = (name: C2PProvider["name"]): C2PProvider => ({
  name,
  async charge() {
    return {
      ok: false,
      status: "DECLINED",
      message:
        "Pago Móvil C2P aún no tiene credenciales del proveedor configuradas.",
    };
  },
});

export const getC2PProvider = (): C2PProvider => {
  const provider = env.C2P_PROVIDER ?? "MOCK";

  switch (provider) {
    case "MOCK":
      return mockC2PProvider;
    case "VESVANK":
      return notConfiguredProvider("VESVANK");
    case "CUSTOM":
      return notConfiguredProvider("CUSTOM");
    default:
      return mockC2PProvider;
  }
};
