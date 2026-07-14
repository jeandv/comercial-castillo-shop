"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";

import { getPaginatedCategories } from "@/actions";
import { queryKeys } from "@/lib/query/query-keys";

export type AdminCategoriesListData = Awaited<
  ReturnType<typeof getPaginatedCategories>
>;

export const useAdminCategoriesQuery = ({
  page,
  initialData,
}: {
  page: number;
  initialData: AdminCategoriesListData;
}) =>
  useQuery({
    queryKey: queryKeys.admin.categories.paginatedList({ page }),
    queryFn: () => getPaginatedCategories({ page }),
    initialData,
    staleTime: 30_000,
  });

export const useInvalidateAdminCategories = () => {
  const queryClient = useQueryClient();

  return () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.categories.all });
    queryClient.invalidateQueries({ queryKey: queryKeys.search.all });
    queryClient.invalidateQueries({ queryKey: queryKeys.admin.categories.all });
    queryClient.invalidateQueries({ queryKey: queryKeys.admin.categories.list });
    queryClient.invalidateQueries({ queryKey: queryKeys.products.all });
    queryClient.invalidateQueries({ queryKey: queryKeys.admin.products.all });
    queryClient.invalidateQueries({ queryKey: queryKeys.admin.products.list });
  };
};
