"use client";

import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";

import type { ExchangeRateDisplayState } from "@/interfaces";
import { getQueryClient } from "@/lib/query/query-client";
import { queryKeys } from "@/lib/query/query-keys";

export const resetExchangeRateCache = () => {
  getQueryClient().invalidateQueries({ queryKey: queryKeys.exchangeRate.state });
};

const fetchExchangeState = async () => {
  const response = await fetch("/api/exchange-rate");

  if (!response.ok) {
    return null;
  }

  return (await response.json()) as ExchangeRateDisplayState;
};

export const useExchangeRate = () => {
  const query = useQuery({
    queryKey: queryKeys.exchangeRate.state,
    queryFn: fetchExchangeState,
  });

  useEffect(() => {
    const handleExchangeRateChanged = () => {
      resetExchangeRateCache();
    };

    window.addEventListener("exchange-rate-settings-changed", handleExchangeRateChanged);

    return () => {
      window.removeEventListener(
        "exchange-rate-settings-changed",
        handleExchangeRateChanged,
      );
    };
  }, []);

  return query.data ?? null;
};
