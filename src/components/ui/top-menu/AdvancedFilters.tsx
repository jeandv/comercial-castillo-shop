"use client";

import { IoOptionsOutline, IoCloseOutline } from "react-icons/io5";
import clsx from "clsx";

import type { SearchFilters } from "./hooks/useSearchPanel";

interface AdvancedFiltersProps {
  filters: SearchFilters;
  onUpdate: <K extends keyof SearchFilters>(key: K, value: SearchFilters[K]) => void;
  onSubmit: () => void;
  onReset: () => void;
  isVisible: boolean;
  onToggle: () => void;
}

const QUICK_PRICES = [
  { label: "Hasta $50k", max: "50000" },
  { label: "Hasta $100k", max: "100000" },
  { label: "Hasta $200k", max: "200000" },
  { label: "+$200k", min: "200000" },
];

export function AdvancedFilters({
  filters,
  onUpdate,
  onSubmit,
  onReset,
  isVisible,
  onToggle,
}: AdvancedFiltersProps) {
  const hasActiveFilters =
    filters.minPrice || filters.maxPrice || filters.brandName;

  return (
    <div className="border-t border-slate-100">
      {/* Toggle button */}
      <button
        type="button"
        onClick={onToggle}
        className={clsx(
          "flex w-full items-center justify-between px-4 py-2.5 text-xs font-semibold transition-[background-color,color,transform] duration-150 ease-[var(--ease-out-emil)] active:scale-[0.99]",
          isVisible
            ? "bg-primary-50 text-primary-600"
            : "text-slate-500 hover:text-primary-600 hover:bg-slate-50"
        )}
      >
        <div className="flex items-center gap-2">
          <IoOptionsOutline size={15} />
          <span>Búsqueda avanzada</span>
          {hasActiveFilters && (
            <span className="animate-scale-in flex h-4 w-4 items-center justify-center rounded-full bg-primary-600 text-[9px] font-black text-white">
              !
            </span>
          )}
        </div>
        <IoOptionsOutline
          size={13}
          className={clsx(
            "transition-transform duration-200",
            isVisible && "rotate-180"
          )}
        />
      </button>

      {/* Expanded panel */}
      {isVisible && (
        <div className="animate-scale-in space-y-4 px-4 pb-4 pt-2">
          {/* Brand filter */}
          <div className="space-y-1.5">
            <label
              htmlFor="search-brand"
              className="text-[10px] font-bold uppercase tracking-widest text-slate-400"
            >
              Marca
            </label>
            <div className="relative">
              <input
                id="search-brand"
                type="text"
                value={filters.brandName}
                onChange={(e) => onUpdate("brandName", e.target.value)}
                placeholder="ej: Samsung, Apple, Nike..."
                className="w-full rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 outline-none transition-[background-color,border-color,box-shadow] duration-150 ease-[var(--ease-out-emil)] placeholder:text-slate-300 focus:border-primary-300 focus:ring-2 focus:ring-primary-200"
              />
              {filters.brandName && (
                <button
                  type="button"
                  onClick={() => onUpdate("brandName", "")}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-300 hover:text-slate-500 transition-colors"
                >
                  <IoCloseOutline size={15} />
                </button>
              )}
            </div>
          </div>

          {/* Price range */}
          <div className="space-y-1.5">
            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
              Rango de precio
            </p>

            {/* Quick filters */}
            <div className="flex flex-wrap gap-1.5">
              {QUICK_PRICES.map((qp) => {
                const isActive =
                  qp.min
                    ? filters.minPrice === qp.min && !filters.maxPrice
                    : filters.maxPrice === qp.max && !filters.minPrice;
                return (
                  <button
                    key={qp.label}
                    type="button"
                    onClick={() => {
                      if (isActive) {
                        onUpdate("minPrice", "");
                        onUpdate("maxPrice", "");
                      } else {
                        onUpdate("minPrice", qp.min ?? "");
                        onUpdate("maxPrice", qp.max ?? "");
                      }
                    }}
                    className={clsx(
                  "motion-pressable rounded-full border px-2.5 py-1 text-[10px] font-semibold",
                      isActive
                        ? "bg-primary-600 text-white border-primary-600"
                        : "bg-white text-slate-600 border-slate-200 hover:border-primary-300 hover:text-primary-600"
                    )}
                  >
                    {qp.label}
                  </button>
                );
              })}
            </div>

            {/* Manual inputs */}
            <div className="flex items-center gap-2">
              <div className="flex-1">
                <input
                  id="search-min-price"
                  type="number"
                  min="0"
                  value={filters.minPrice}
                  onChange={(e) => onUpdate("minPrice", e.target.value)}
                  placeholder="Mín"
                  className="w-full rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 outline-none transition-[background-color,border-color,box-shadow] duration-150 ease-[var(--ease-out-emil)] placeholder:text-slate-300 focus:border-primary-300 focus:ring-2 focus:ring-primary-200"
                />
              </div>
              <span className="text-slate-300 text-sm flex-shrink-0">–</span>
              <div className="flex-1">
                <input
                  id="search-max-price"
                  type="number"
                  min="0"
                  value={filters.maxPrice}
                  onChange={(e) => onUpdate("maxPrice", e.target.value)}
                  placeholder="Máx"
                  className="w-full rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 outline-none transition-[background-color,border-color,box-shadow] duration-150 ease-[var(--ease-out-emil)] placeholder:text-slate-300 focus:border-primary-300 focus:ring-2 focus:ring-primary-200"
                />
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              onClick={onReset}
              className="motion-pressable flex-1 rounded-md border border-slate-200 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-50"
            >
              Limpiar filtros
            </button>
            <button
              type="button"
              onClick={onSubmit}
              className="motion-pressable flex-1 rounded-md bg-primary-600 py-2 text-xs font-semibold text-white hover:bg-primary-700"
            >
              Aplicar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
