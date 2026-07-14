"use client";

import { Suspense } from "react";
import { IoSearchOutline, IoCloseOutline } from "react-icons/io5";

import { useSearchPanel } from "./hooks/useSearchPanel";
import { CategorySelector } from "./CategorySelector";
import { SearchDropdown } from "./SearchDropdown";

function SearchBarInner() {
  const {
    searchTerm,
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
  } = useSearchPanel();

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitSearch(searchTerm);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      setIsOpen(false);
      setShowAdvanced(false);
      inputRef.current?.blur();
    }
  };

  return (
    <div
      ref={containerRef}
      className="flex-grow max-w-2xl mx-4 relative"
      role="search"
    >
      <form
        onSubmit={handleFormSubmit}
        className="flex gap-1.5 group"
      >
        {/* Category Button */}
        <CategorySelector
          selectedId={filters.categoryId}
          onSelect={(id) => updateFilter("categoryId", id)}
        />

        {/* Search Input */}
        <div className="relative flex-grow">
          {/* Search icon */}
          <div className="pointer-events-none absolute inset-y-0 left-0 z-10 flex items-center pl-3 text-slate-400 transition-colors duration-150 ease-[var(--ease-out-emil)] group-focus-within:text-primary-500">
            <IoSearchOutline size={18} />
          </div>

          <input
            ref={inputRef}
            id="search-input"
            type="text"
            value={searchTerm}
            onChange={(e) => handleInputChange(e.target.value)}
            onFocus={handleInputFocus}
            onKeyDown={handleKeyDown}
            placeholder="Buscar productos, marcas y más..."
            autoComplete="off"
            aria-label="Buscar productos"
            className="w-full rounded-md border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-9 text-sm text-slate-700 outline-none transition-[background-color,border-color,box-shadow] duration-150 ease-[var(--ease-out-emil)] placeholder:text-slate-400 focus:border-primary-300 focus:bg-white focus:ring-4 focus:ring-primary-50"
          />

          {/* Clear button */}
          {searchTerm && (
            <button
              type="button"
              onClick={clearSearch}
              className="absolute inset-y-0 right-0 z-10 flex items-center pr-3 text-slate-300 transition-[color,transform] duration-150 ease-[var(--ease-out-emil)] hover:text-slate-600 active:scale-95"
              aria-label="Limpiar búsqueda"
            >
              <IoCloseOutline size={17} />
            </button>
          )}
        </div>

        {/* Submit button */}
        <button
          type="submit"
          className="motion-pressable flex-shrink-0 rounded-md bg-primary-600 px-3.5 text-white shadow-sm shadow-primary-500/20 hover:bg-primary-700"
          aria-label="Buscar"
        >
          <IoSearchOutline size={17} />
        </button>
      </form>

      {/* Dropdown panel */}
      <SearchDropdown
        isOpen={isOpen}
        query={searchTerm}
        filters={filters}
        onFilterUpdate={updateFilter}
        showAdvanced={showAdvanced}
        onToggleAdvanced={() => setShowAdvanced((v) => !v)}
        history={history}
        onHistorySelect={(term) => {
          submitSearch(term);
        }}
        onHistoryRemove={removeHistoryItem}
        onHistoryClear={clearHistory}
        onSuggestionSelect={(term) => {
          submitSearch(term);
        }}
        onSubmitFilters={() => submitSearch(searchTerm)}
        onResetFilters={() => {
          updateFilter("minPrice", "");
          updateFilter("maxPrice", "");
          updateFilter("brandName", "");
          updateFilter("categoryId", "");
        }}
      />
    </div>
  );
}

export const SearchBar = () => (
  <Suspense
    fallback={
      <div className="flex-grow max-w-2xl mx-4 h-10 bg-slate-100 rounded-md animate-pulse" />
    }
  >
    <SearchBarInner />
  </Suspense>
);
