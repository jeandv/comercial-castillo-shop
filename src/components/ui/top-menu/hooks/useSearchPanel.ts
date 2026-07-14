"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";

const SEARCH_HISTORY_KEY = "search_history_v1";
const MAX_HISTORY = 5;

export interface SearchFilters {
  categoryId: string;
  brandName: string;
  minPrice: string;
  maxPrice: string;
}

const DEFAULT_FILTERS: SearchFilters = {
  categoryId: "",
  brandName: "",
  minPrice: "",
  maxPrice: "",
};

export function useSearchPanel() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [searchTerm, setSearchTerm] = useState(
    searchParams.get("query") ?? ""
  );
  const [isOpen, setIsOpen] = useState(false);
  const [filters, setFilters] = useState<SearchFilters>(() => ({
    categoryId: searchParams.get("categoryId") ?? "",
    brandName: searchParams.get("brandName") ?? "",
    minPrice: searchParams.get("minPrice") ?? "",
    maxPrice: searchParams.get("maxPrice") ?? "",
  }));
  const [showAdvanced, setShowAdvanced] = useState(
    // Auto-open advanced panel if any filter is active in URL
    !!(searchParams.get("brandName") || searchParams.get("minPrice") || searchParams.get("maxPrice"))
  );
  const [history, setHistory] = useState<string[]>([]);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Sync input AND filters with URL on navigation
  useEffect(() => {
    setSearchTerm(searchParams.get("query") ?? "");
    setFilters({
      categoryId: searchParams.get("categoryId") ?? "",
      brandName: searchParams.get("brandName") ?? "",
      minPrice: searchParams.get("minPrice") ?? "",
      maxPrice: searchParams.get("maxPrice") ?? "",
    });
  }, [searchParams]);

  // Load history from localStorage (client-only)
  useEffect(() => {
    try {
      const raw = localStorage.getItem(SEARCH_HISTORY_KEY);
      setHistory(raw ? (JSON.parse(raw) as string[]) : []);
    } catch {
      setHistory([]);
    }
  }, []);

  // Close on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
        setShowAdvanced(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const saveHistory = useCallback((term: string) => {
    const trimmed = term.trim();
    if (!trimmed) return;
    setHistory((prev) => {
      const updated = [trimmed, ...prev.filter((h) => h !== trimmed)].slice(
        0,
        MAX_HISTORY
      );
      try {
        localStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(updated));
      } catch {
        // ignore
      }
      return updated;
    });
  }, []);

  const removeHistoryItem = useCallback((term: string) => {
    setHistory((prev) => {
      const updated = prev.filter((h) => h !== term);
      try {
        localStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(updated));
      } catch {
        // ignore
      }
      return updated;
    });
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
    try {
      localStorage.removeItem(SEARCH_HISTORY_KEY);
    } catch {
      // ignore
    }
  }, []);

  const submitSearch = useCallback(
    (term: string, overrideFilters?: Partial<SearchFilters>) => {
      const query = term.trim();
      const activeFilters = { ...filters, ...overrideFilters };

      const params = new URLSearchParams();
      if (query) params.set("query", query);
      if (activeFilters.categoryId) params.set("categoryId", activeFilters.categoryId);
      if (activeFilters.brandName) params.set("brandName", activeFilters.brandName);
      if (activeFilters.minPrice) params.set("minPrice", activeFilters.minPrice);
      if (activeFilters.maxPrice) params.set("maxPrice", activeFilters.maxPrice);
      params.delete("page");

      if (query) saveHistory(query);

      setIsOpen(false);
      setShowAdvanced(false);
      router.push(`/?${params.toString()}`);
    },
    [filters, router, saveHistory]
  );

  const handleInputChange = useCallback((value: string) => {
    setSearchTerm(value);
    setIsOpen(true);
  }, []);

  const handleInputFocus = useCallback(() => {
    setIsOpen(true);
  }, []);

  const clearSearch = useCallback(() => {
    setSearchTerm("");
    setFilters(DEFAULT_FILTERS);
    inputRef.current?.focus();
  }, []);

  const updateFilter = useCallback(
    <K extends keyof SearchFilters>(key: K, value: SearchFilters[K]) => {
      setFilters((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  return {
    searchTerm,
    setSearchTerm,
    isOpen,
    setIsOpen,
    filters,
    updateFilter,
    showAdvanced,
    setShowAdvanced,
    history,
    removeHistoryItem,
    clearHistory,
    containerRef,
    inputRef,
    submitSearch,
    handleInputChange,
    handleInputFocus,
    clearSearch,
  };
}
