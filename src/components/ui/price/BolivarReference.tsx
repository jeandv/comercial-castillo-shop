"use client";

import clsx from "clsx";

import type { ExchangeRateQuote } from "@/interfaces";
import { bolivarFormat, usdToBolivares } from "@/utils";

interface Props {
  amountUsd: number;
  quote?: ExchangeRateQuote | null;
  className?: string;
  prefix?: string;
  showRate?: boolean;
}

export const BolivarReference = ({
  amountUsd,
  quote,
  className,
  prefix,
  showRate = false,
}: Props) => {
  if (!quote) {
    return null;
  }

  return (
    <span className={clsx("text-xs font-bold text-emerald-700", className)}>
      {prefix} {bolivarFormat(usdToBolivares(amountUsd, quote.rate))}
      {showRate && (
        <span className="ml-1 font-medium text-slate-400">
          | {quote.label}: {bolivarFormat(quote.rate)}
        </span>
      )}
    </span>
  );
};
