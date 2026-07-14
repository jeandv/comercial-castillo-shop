"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";

import { getUserAddress } from "@/actions";
import type { Address } from "@/interfaces";
import { queryKeys } from "@/lib/query/query-keys";

export const useUserAddressQuery = (userId?: string, initialData?: Partial<Address> | null) =>
  useQuery({
    queryKey: queryKeys.user.address(userId ?? ""),
    queryFn: async () => (userId ? getUserAddress(userId) : null),
    enabled: !!userId,
    initialData,
    staleTime: 2 * 60 * 1000,
  });

export const useInvalidateUserAddress = () => {
  const queryClient = useQueryClient();

  return (userId: string) =>
    queryClient.invalidateQueries({ queryKey: queryKeys.user.address(userId) });
};
