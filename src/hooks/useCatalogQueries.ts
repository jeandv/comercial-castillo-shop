"use client";

import { useQuery } from "@tanstack/react-query";

import {
  getCategories,
  getPaginatedProductsWithImages,
  getProductsBySlugs,
} from "@/actions";
import type { Category, Product } from "@/interfaces";
import { queryKeys } from "@/lib/query/query-keys";

const EMPTY_PRODUCTS: Product[] = [];

export const useCategoriesQuery = (initialData?: Category[]) =>
  useQuery({
    queryKey: queryKeys.categories.list,
    queryFn: async () => (await getCategories()) as Category[],
    initialData,
    staleTime: 5 * 60 * 1000,
  });

export const useCartRecommendationsQuery = (enabled = true) =>
  useQuery({
    queryKey: queryKeys.products.recommendations,
    queryFn: async () => {
      const { products } = await getPaginatedProductsWithImages({
        take: 6,
        page: 1,
      });

      return products as Product[];
    },
    enabled,
    staleTime: 5 * 60 * 1000,
  });

export const useProductsBySlugsQuery = (slugs: string[]) =>
  useQuery({
    queryKey: queryKeys.products.bySlugs(slugs),
    queryFn: async () => (await getProductsBySlugs(slugs)) as Product[],
    enabled: slugs.length > 0,
    initialData: slugs.length === 0 ? EMPTY_PRODUCTS : undefined,
    staleTime: 2 * 60 * 1000,
  });
