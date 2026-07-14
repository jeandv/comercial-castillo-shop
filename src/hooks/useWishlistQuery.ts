"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { getWishlist, type WishlistProduct } from "@/actions/wishlist/get-wishlist";
import { isInWishlist } from "@/actions/wishlist/is-in-wishlist";
import { removeFromWishlist } from "@/actions/wishlist/remove-from-wishlist";
import { toggleWishlist } from "@/actions/wishlist/toggle-wishlist";
import { queryKeys } from "@/lib/query/query-keys";

interface UseWishlistQueryOptions {
  initialItems?: WishlistProduct[];
}

const readWishlist = async (): Promise<WishlistProduct[]> => {
  const result = await getWishlist();

  if (!result.ok) {
    throw new Error(result.message);
  }

  return result.items;
};

const readWishlistStatus = async (productId: string): Promise<boolean> =>
  isInWishlist(productId);

export const useWishlistQuery = ({ initialItems }: UseWishlistQueryOptions = {}) =>
  useQuery({
    queryKey: queryKeys.wishlist.list,
    queryFn: readWishlist,
    initialData: initialItems,
  });

export const useWishlistStatusQuery = (
  productId: string,
  initialIsInWishlist: boolean,
) =>
  useQuery({
    queryKey: queryKeys.wishlist.item(productId),
    queryFn: () => readWishlistStatus(productId),
    initialData: initialIsInWishlist,
  });

export const useToggleWishlistMutation = (productId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const result = await toggleWishlist(productId);

      if (!result.ok) {
        throw new Error(result.message);
      }

      return result;
    },
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: queryKeys.wishlist.item(productId) });

      const previousStatus = queryClient.getQueryData<boolean>(
        queryKeys.wishlist.item(productId),
      );

      queryClient.setQueryData(
        queryKeys.wishlist.item(productId),
        !(previousStatus ?? false),
      );

      return { previousStatus };
    },
    onError: (_error, _variables, context) => {
      if (context?.previousStatus !== undefined) {
        queryClient.setQueryData(
          queryKeys.wishlist.item(productId),
          context.previousStatus,
        );
      }
    },
    onSuccess: (result) => {
      queryClient.setQueryData(
        queryKeys.wishlist.item(productId),
        result.action === "added",
      );
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.wishlist.list });
      queryClient.invalidateQueries({ queryKey: queryKeys.wishlist.item(productId) });
    },
  });
};

export const useRemoveFromWishlistMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (productId: string) => {
      const result = await removeFromWishlist(productId);

      if (!result.ok) {
        throw new Error(result.message);
      }

      return productId;
    },
    onMutate: async (productId) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.wishlist.list });

      const previous = queryClient.getQueryData<WishlistProduct[]>(
        queryKeys.wishlist.list,
      );

      queryClient.setQueryData<WishlistProduct[]>(
        queryKeys.wishlist.list,
        (current = []) => current.filter((item) => item.id !== productId),
      );
      queryClient.setQueryData(queryKeys.wishlist.item(productId), false);

      return { previous };
    },
    onError: (_error, productId, context) => {
      if (context?.previous) {
        queryClient.setQueryData(queryKeys.wishlist.list, context.previous);
      }

      queryClient.invalidateQueries({ queryKey: queryKeys.wishlist.item(productId) });
    },
    onSettled: (_data, _error, productId) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.wishlist.list });
      queryClient.invalidateQueries({ queryKey: queryKeys.wishlist.item(productId) });
    },
  });
};
