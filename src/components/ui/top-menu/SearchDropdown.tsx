"use client";

import {
  useState,
  useEffect,
  type RefObject,
} from "react";
import { useQuery } from "@tanstack/react-query";

import { getSearchSuggestions } from "@/actions/product/get-search-suggestions";
import { getMostSearchedProducts } from "@/actions/product/get-most-searched-products";
import { getProductsOnSale } from "@/actions/product/get-products-on-sale";

import type { SearchSuggestion } from "@/actions/product/get-search-suggestions";
import type { MostSearchedProduct } from "@/actions/product/get-most-searched-products";
import type { SaleProduct } from "@/actions/product/get-products-on-sale";
import type { SearchFilters } from "./hooks/useSearchPanel";

import { SearchSuggestions } from "./SearchSuggestions";
import { SearchHistoryPanel } from "./SearchHistoryPanel";
import { SearchOffersCarousel } from "./SearchOffersCarousel";
import { AdvancedFilters } from "./AdvancedFilters";
import { queryKeys } from "@/lib/query/query-keys";

function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

interface SearchDropdownProps {
  isOpen: boolean;
  query: string;
  filters: SearchFilters;
  onFilterUpdate: <K extends keyof SearchFilters>(key: K, value: SearchFilters[K]) => void;
  showAdvanced: boolean;
  onToggleAdvanced: () => void;
  history: string[];
  onHistorySelect: (term: string) => void;
  onHistoryRemove: (term: string) => void;
  onHistoryClear: () => void;
  onSuggestionSelect: (term: string) => void;
  onSubmitFilters: () => void;
  onResetFilters: () => void;
  dropdownRef?: RefObject<HTMLDivElement | null>;
}

export function SearchDropdown({
  isOpen,
  query,
  filters,
  onFilterUpdate,
  showAdvanced,
  onToggleAdvanced,
  history,
  onHistorySelect,
  onHistoryRemove,
  onHistoryClear,
  onSuggestionSelect,
  onSubmitFilters,
  onResetFilters,
}: SearchDropdownProps) {
  const debouncedQuery = useDebounce(query, 280);

  const showStaticContent = !query.trim();
  const trimmedDebouncedQuery = debouncedQuery.trim();
  const suggestionsQuery = useQuery({
    queryKey: queryKeys.search.suggestions(trimmedDebouncedQuery),
    queryFn: () => getSearchSuggestions(trimmedDebouncedQuery),
    enabled: isOpen && trimmedDebouncedQuery.length >= 2,
  });
  const staticContentQuery = useQuery({
    queryKey: queryKeys.search.staticContent,
    queryFn: async () => {
      const [trending, saleProducts] = await Promise.all([
        getMostSearchedProducts(5),
        getProductsOnSale(8),
      ]);

      return { trending, saleProducts };
    },
    enabled: isOpen && showStaticContent,
    staleTime: 5 * 60 * 1000,
  });

  const suggestions: SearchSuggestion[] = suggestionsQuery.data ?? [];
  const trending: MostSearchedProduct[] = staticContentQuery.data?.trending ?? [];
  const saleProducts: SaleProduct[] = staticContentQuery.data?.saleProducts ?? [];

  if (!isOpen) return null;
  const isSearchSuggestionsLoading =
    !showStaticContent && suggestionsQuery.isFetching;
  const isStaticContentLoading =
    showStaticContent && staticContentQuery.isPending;

  return (
    <div
      className="motion-panel absolute left-0 right-0 top-[calc(100%+4px)] z-40 origin-top overflow-hidden rounded-md border border-slate-100 bg-white shadow-2xl shadow-slate-300/40"
      role="dialog"
      aria-label="Panel de búsqueda"
    >
      {/* Suggestions + History */}
      <div className="max-h-72 overflow-y-auto custom-scrollbar">
        {/* History (only shown when input is empty) */}
        {showStaticContent && (
          <SearchHistoryPanel
            history={history}
            onSelect={onHistorySelect}
            onRemove={onHistoryRemove}
            onClearAll={onHistoryClear}
          />
        )}

        {/* Autocomplete suggestions */}
        <SearchSuggestions
          suggestions={suggestions}
          trending={trending}
          query={query}
          isLoading={isSearchSuggestionsLoading || isStaticContentLoading}
          onSelect={onSuggestionSelect}
        />
      </div>

      {/* Offers carousel (only when input is empty and sale products exist) */}
      {showStaticContent && saleProducts.length > 0 && (
        <SearchOffersCarousel products={saleProducts} />
      )}

      {/* Advanced filters */}
      <AdvancedFilters
        filters={filters}
        onUpdate={onFilterUpdate}
        onSubmit={onSubmitFilters}
        onReset={onResetFilters}
        isVisible={showAdvanced}
        onToggle={onToggleAdvanced}
      />
    </div>
  );
}
