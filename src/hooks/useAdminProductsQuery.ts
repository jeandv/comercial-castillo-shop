"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";

import { getBulkDiscounts, getPaginatedProductsWithImages } from "@/actions";
import { queryKeys } from "@/lib/query/query-keys";

interface AdminProductsQueryParams {
  page: number;
  query?: string;
  categoryId?: string;
  sort?: string;
}

export type AdminProductsListData = Awaited<
  ReturnType<typeof getPaginatedProductsWithImages>
>;

export interface AdminBulkDiscount {
  id: string;
  discountPercentage: number;
  targetType: string;
  expiresAt: Date | string;
  isActive: boolean;
  category?: { name: string } | null;
  brand?: { name: string } | null;
}

export const useAdminBulkDiscountsQuery = (initialData: AdminBulkDiscount[]) =>
  useQuery({
    queryKey: queryKeys.admin.products.bulkDiscounts,
    queryFn: async () => {
      const result = await getBulkDiscounts();

      if (!result.ok) {
        throw new Error(result.message);
      }

      return (result.discounts ?? []) as AdminBulkDiscount[];
    },
    initialData,
    staleTime: 30_000,
  });

export const useAdminProductsQuery = ({
  params,
  initialData,
}: {
  params: AdminProductsQueryParams;
  initialData: AdminProductsListData;
}) =>
  useQuery({
    queryKey: queryKeys.admin.products.paginatedList(params),
    queryFn: () =>
      getPaginatedProductsWithImages({
        page: params.page,
        query: params.query,
        categoryId: params.categoryId,
        sort: params.sort,
        includeInactive: true,
      }),
    initialData,
    staleTime: 30_000,
  });

export const useInvalidateAdminProducts = () => {
  const queryClient = useQueryClient();

  return () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.products.all });
    queryClient.invalidateQueries({ queryKey: queryKeys.search.all });
    queryClient.invalidateQueries({ queryKey: queryKeys.admin.products.all });
    queryClient.invalidateQueries({ queryKey: queryKeys.admin.products.list });
    queryClient.invalidateQueries({ queryKey: queryKeys.admin.products.bulkDiscounts });
  };
};
