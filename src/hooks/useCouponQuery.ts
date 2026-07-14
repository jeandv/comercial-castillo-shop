"use client";

import { useQuery } from "@tanstack/react-query";

import { getCouponByCode } from "@/actions";
import { queryKeys } from "@/lib/query/query-keys";

export const useCouponByCodeQuery = (code: string | null) =>
  useQuery({
    queryKey: queryKeys.coupons.byCode(code ?? ""),
    queryFn: () => getCouponByCode(code ?? ""),
    enabled: !!code,
    staleTime: 5 * 60 * 1000,
  });
