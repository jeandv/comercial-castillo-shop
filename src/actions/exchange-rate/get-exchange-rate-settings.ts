"use server";

import { getExchangeRateDisplayState } from "@/lib/exchange/rates";

export const getExchangeRateSettingsAction = async () => {
  const state = await getExchangeRateDisplayState();

  return {
    ok: true,
    ...state,
  };
};
