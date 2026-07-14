"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { createCoupon, deleteCoupon, getAdminCoupons, toggleCouponStatus } from "@/actions";
import type { AdminCouponItem } from "@/interfaces";
import { queryKeys } from "@/lib/query/query-keys";

const STALE_TIME = 30_000;

const readAllAdminCoupons = async (): Promise<AdminCouponItem[]> => {
  const result = await getAdminCoupons();

  if (!result.ok) {
    throw new Error(result.message);
  }

  return result.coupons;
};

const readProductAdminCoupons = async (
  productId: string,
): Promise<AdminCouponItem[]> => {
  const result = await getAdminCoupons({ productId });

  if (!result.ok) {
    throw new Error(result.message);
  }

  return result.coupons;
};

interface UseAdminCouponsQueryOptions {
  initialData?: AdminCouponItem[];
  productId?: string;
}

export const useAdminCouponsQuery = ({
  initialData,
  productId,
}: UseAdminCouponsQueryOptions = {}) =>
  useQuery({
    queryKey: productId
      ? queryKeys.admin.coupons.byProduct(productId)
      : queryKeys.admin.coupons.all,
    queryFn: productId
      ? () => readProductAdminCoupons(productId)
      : readAllAdminCoupons,
    initialData,
    staleTime: STALE_TIME,
  });

export const useToggleCouponStatusMutation = (productId?: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (couponId: string) => {
      const result = await toggleCouponStatus(couponId);

      if (!result.ok) {
        throw new Error(result.message);
      }

      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.coupons.all });

      if (productId) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.admin.coupons.byProduct(productId),
        });
      }
    },
  });
};

export const useDeleteCouponMutation = (productId?: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (couponId: string) => {
      const result = await deleteCoupon(couponId);

      if (!result.ok) {
        throw new Error(result.message);
      }

      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.coupons.all });

      if (productId) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.admin.coupons.byProduct(productId),
        });
      }
    },
  });
};

export const useCreateCouponMutation = (productId?: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: Parameters<typeof createCoupon>[0]) => {
      const result = await createCoupon(input);

      if (!result.ok) {
        throw new Error(result.message);
      }

      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.coupons.all });

      if (productId) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.admin.coupons.byProduct(productId),
        });
      }
    },
  });
};
