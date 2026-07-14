"use client";

import { useQuery } from "@tanstack/react-query";

import { getCountries } from "@/actions";
import type { Country } from "@/interfaces";
import { queryKeys } from "@/lib/query/query-keys";

export const useCountriesQuery = (initialData?: Country[]) =>
  useQuery({
    queryKey: queryKeys.countries.list,
    queryFn: async () => (await getCountries()) as Country[],
    initialData,
    staleTime: 30 * 60 * 1000,
  });
