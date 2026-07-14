"use client";

import { useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import clsx from "clsx";
import {
  IoCloseOutline,
  IoOptionsOutline,
  IoPricetagOutline,
  IoTrashOutline,
} from "react-icons/io5";

import type { ProductFilterOption } from "@/actions";

const MIN_PRICE = 0;
const MAX_PRICE = 5000;

const PRICE_PRESETS = [
  { label: "$0 - $100", min: 0, max: 100 },
  { label: "$100 - $300", min: 100, max: 300 },
  { label: "$300 - $500", min: 300, max: 500 },
  { label: "$500 - $800", min: 500, max: 800 },
  { label: "$800 - $1200", min: 800, max: 1200 },
  { label: "$1200 - $2000", min: 1200, max: 2000 },
  { label: "$2000 - $5000", min: 2000, max: 5000 },
];

interface ProductFiltersProps {
  brands: ProductFilterOption[];
  categories: ProductFilterOption[];
  discountCount: number;
  lockedBrandLabel?: string;
  lockedCategoryLabel?: string;
}

const parseList = (value: string | null) =>
  value
    ?.split(",")
    .map((item) => item.trim())
    .filter(Boolean) ?? [];

const formatList = (values: string[]) => values.join(",");

const clampPrice = (value: number) =>
  Math.min(MAX_PRICE, Math.max(MIN_PRICE, value));

export const ProductFilters = ({
  brands,
  categories,
  discountCount,
  lockedBrandLabel,
  lockedCategoryLabel,
}: ProductFiltersProps) => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const selectedBrands = useMemo(() => {
    const values = [
      ...parseList(searchParams.get("brandIds")),
      ...parseList(searchParams.get("brandId")),
    ];
    return Array.from(new Set(values));
  }, [searchParams]);

  const selectedCategories = useMemo(() => {
    const values = [
      ...parseList(searchParams.get("categoryIds")),
      ...parseList(searchParams.get("categoryId")),
    ];
    return Array.from(new Set(values));
  }, [searchParams]);

  const minPrice = searchParams.get("minPrice") ?? "";
  const maxPrice = searchParams.get("maxPrice") ?? "";
  const discountOnly = searchParams.get("discountOnly") === "1";

  const activeCount =
    selectedBrands.length +
    selectedCategories.length +
    (minPrice || maxPrice ? 1 : 0) +
    (discountOnly ? 1 : 0);

  const replaceParams = (mutate: (params: URLSearchParams) => void) => {
    const params = new URLSearchParams(searchParams.toString());
    mutate(params);
    params.delete("page");
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, {
      scroll: false,
    });
  };

  const setPrice = (key: "minPrice" | "maxPrice", rawValue: string) => {
    replaceParams((params) => {
      if (!rawValue) {
        params.delete(key);
        return;
      }

      const value = clampPrice(Number(rawValue));
      params.set(key, String(value));
    });
  };

  const setPriceRange = (min: number, max: number) => {
    const isActive = minPrice === String(min) && maxPrice === String(max);

    replaceParams((params) => {
      if (isActive) {
        params.delete("minPrice");
        params.delete("maxPrice");
        return;
      }

      params.set("minPrice", String(min));
      params.set("maxPrice", String(max));
    });
  };

  const toggleListValue = (
    key: "brandIds" | "categoryIds",
    legacyKey: "brandId" | "categoryId",
    value: string,
  ) => {
    replaceParams((params) => {
      const selected = new Set([
        ...parseList(params.get(key)),
        ...parseList(params.get(legacyKey)),
      ]);

      if (selected.has(value)) {
        selected.delete(value);
      } else {
        selected.add(value);
      }

      params.delete(legacyKey);

      if (selected.size) {
        params.set(key, formatList(Array.from(selected)));
      } else {
        params.delete(key);
      }
    });
  };

  const toggleDiscount = () => {
    replaceParams((params) => {
      if (params.get("discountOnly") === "1") {
        params.delete("discountOnly");
      } else {
        params.set("discountOnly", "1");
      }
    });
  };

  const clearFilters = () => {
    replaceParams((params) => {
      [
        "brandId",
        "brandIds",
        "brandName",
        "categoryId",
        "categoryIds",
        "discountOnly",
        "minPrice",
        "maxPrice",
      ].forEach((key) => params.delete(key));
    });
  };

  const removeFilter = (key: "brandIds" | "categoryIds", value: string) => {
    replaceParams((params) => {
      const values = parseList(params.get(key)).filter((item) => item !== value);
      const legacyKey = key === "brandIds" ? "brandId" : "categoryId";
      const legacyValues = parseList(params.get(legacyKey)).filter(
        (item) => item !== value,
      );
      const nextValues = [...legacyValues, ...values];

      params.delete(legacyKey);
      if (nextValues.length) {
        params.set(key, formatList(Array.from(new Set(nextValues))));
      } else {
        params.delete(key);
      }
    });
  };

  const brandMap = new Map(brands.map((brand) => [brand.id, brand.name]));
  const categoryMap = new Map(
    categories.map((category) => [category.id, category.name]),
  );

  const filterContent = (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-primary-600">
            Refinar busqueda
          </p>
          <h2 className="mt-1 text-lg font-black text-slate-900">Filtros</h2>
        </div>
        {activeCount > 0 && (
          <button
            type="button"
            onClick={clearFilters}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 px-2.5 py-1.5 text-xs font-bold text-slate-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
          >
            <IoTrashOutline size={14} />
            Limpiar
          </button>
        )}
      </div>

      <button
        type="button"
        onClick={clearFilters}
        className={clsx(
          "flex w-full items-center justify-between rounded-md border px-3 py-2.5 text-sm font-black transition",
          activeCount === 0
            ? "border-primary-200 bg-primary-50 text-primary-700"
            : "border-slate-200 bg-white text-slate-600 hover:border-primary-300 hover:text-primary-700",
        )}
      >
        Ver todos
        <span className="text-xs font-bold text-slate-400">
          sin filtros
        </span>
      </button>

      {(lockedBrandLabel || lockedCategoryLabel || activeCount > 0) && (
        <div className="flex flex-wrap gap-2">
          {lockedCategoryLabel && (
            <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600">
              {lockedCategoryLabel}
            </span>
          )}
          {lockedBrandLabel && (
            <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600">
              {lockedBrandLabel}
            </span>
          )}
          {(minPrice || maxPrice) && (
            <button
              type="button"
              onClick={() =>
                replaceParams((params) => {
                  params.delete("minPrice");
                  params.delete("maxPrice");
                })
              }
              className="inline-flex items-center gap-1 rounded-md bg-primary-50 px-2.5 py-1 text-xs font-bold text-primary-700"
            >
              ${minPrice || MIN_PRICE} - ${maxPrice || MAX_PRICE}
              <IoCloseOutline size={14} />
            </button>
          )}
          {discountOnly && (
            <button
              type="button"
              onClick={toggleDiscount}
              className="inline-flex items-center gap-1 rounded-md bg-red-50 px-2.5 py-1 text-xs font-bold text-red-600"
            >
              Con descuento
              <IoCloseOutline size={14} />
            </button>
          )}
          {selectedBrands.map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => removeFilter("brandIds", id)}
              className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700"
            >
              {brandMap.get(id) ?? "Marca"}
              <IoCloseOutline size={14} />
            </button>
          ))}
          {selectedCategories.map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => removeFilter("categoryIds", id)}
              className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700"
            >
              {categoryMap.get(id) ?? "Categoría"}
              <IoCloseOutline size={14} />
            </button>
          ))}
        </div>
      )}

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-black text-slate-900">Precio</h3>
          <span className="text-xs font-semibold text-slate-400">
            $0 - $5000
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <label className="space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
              Minimo
            </span>
            <input
              type="number"
              min={MIN_PRICE}
              max={MAX_PRICE}
              value={minPrice}
              onChange={(event) => setPrice("minPrice", event.target.value)}
              placeholder="0"
              className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 outline-none transition focus:border-primary-300 focus:ring-4 focus:ring-primary-50"
            />
          </label>
          <label className="space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
              Maximo
            </span>
            <input
              type="number"
              min={MIN_PRICE}
              max={MAX_PRICE}
              value={maxPrice}
              onChange={(event) => setPrice("maxPrice", event.target.value)}
              placeholder="5000"
              className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 outline-none transition focus:border-primary-300 focus:ring-4 focus:ring-primary-50"
            />
          </label>
        </div>

        <div className="space-y-2">
          <input
            type="range"
            min={MIN_PRICE}
            max={MAX_PRICE}
            step="50"
            value={minPrice || MIN_PRICE}
            onChange={(event) => setPrice("minPrice", event.target.value)}
            aria-label="Precio minimo"
            className="w-full accent-primary-600"
          />
          <input
            type="range"
            min={MIN_PRICE}
            max={MAX_PRICE}
            step="50"
            value={maxPrice || MAX_PRICE}
            onChange={(event) => setPrice("maxPrice", event.target.value)}
            aria-label="Precio maximo"
            className="w-full accent-primary-600"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {PRICE_PRESETS.map((preset) => {
            const isActive =
              minPrice === String(preset.min) && maxPrice === String(preset.max);

            return (
              <button
                key={preset.label}
                type="button"
                onClick={() => setPriceRange(preset.min, preset.max)}
                className={clsx(
                  "rounded-md border px-2.5 py-1.5 text-xs font-bold transition",
                  isActive
                    ? "border-primary-600 bg-primary-600 text-white"
                    : "border-slate-200 bg-white text-slate-600 hover:border-primary-300 hover:text-primary-700",
                )}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </section>

      <section className="space-y-3">
        <button
          type="button"
          onClick={toggleDiscount}
          className={clsx(
            "flex w-full items-center justify-between rounded-md border px-3 py-3 text-left transition",
            discountOnly
              ? "border-red-200 bg-red-50 text-red-700"
              : "border-slate-200 bg-white text-slate-700 hover:border-red-200 hover:bg-red-50",
          )}
        >
          <span className="inline-flex items-center gap-2 text-sm font-bold">
            <IoPricetagOutline size={17} />
            Con descuento
          </span>
          <span className="text-xs font-black">{discountCount}</span>
        </button>
      </section>

      {brands.length > 0 && (
        <section className="space-y-3">
          <h3 className="text-sm font-black text-slate-900">Marcas</h3>
          <div className="max-h-64 space-y-1 overflow-y-auto pr-1">
            {brands.map((brand) => {
              const checked = selectedBrands.includes(brand.id);
              return (
                <label
                  key={brand.id}
                  className="flex cursor-pointer items-center justify-between gap-3 rounded-md px-2 py-2 text-sm transition hover:bg-slate-50"
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        toggleListValue("brandIds", "brandId", brand.id)
                      }
                      className="h-4 w-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500"
                    />
                    <span className="truncate font-semibold text-slate-700">
                      {brand.name}
                    </span>
                  </span>
                  <span className="text-xs font-bold text-slate-400">
                    {brand.count}
                  </span>
                </label>
              );
            })}
          </div>
        </section>
      )}

      {categories.length > 0 && (
        <section className="space-y-3">
          <h3 className="text-sm font-black text-slate-900">Categorías</h3>
          <div className="max-h-64 space-y-1 overflow-y-auto pr-1">
            {categories.map((category) => {
              const checked = selectedCategories.includes(category.id);
              return (
                <label
                  key={category.id}
                  className="flex cursor-pointer items-center justify-between gap-3 rounded-md px-2 py-2 text-sm transition hover:bg-slate-50"
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        toggleListValue("categoryIds", "categoryId", category.id)
                      }
                      className="h-4 w-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500"
                    />
                    <span className="truncate font-semibold text-slate-700">
                      {category.name}
                    </span>
                  </span>
                  <span className="text-xs font-bold text-slate-400">
                    {category.count}
                  </span>
                </label>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );

  return (
    <>
      <div className="mb-4 flex items-center justify-between gap-3 lg:hidden">
        <button
          type="button"
          onClick={() => setIsMobileOpen(true)}
          className="inline-flex items-center gap-2 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm font-black text-slate-700 shadow-sm transition hover:border-primary-300 hover:text-primary-700"
        >
          <IoOptionsOutline size={18} />
          Filtros
          {activeCount > 0 && (
            <span className="rounded-full bg-primary-600 px-1.5 py-0.5 text-[10px] font-black text-white">
              {activeCount}
            </span>
          )}
        </button>
      </div>

      <aside className="hidden lg:block lg:w-72 lg:shrink-0">
        <div className="sticky top-28 rounded-md border border-slate-200 bg-white p-5 shadow-sm">
          {filterContent}
        </div>
      </aside>

      {isMobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Cerrar filtros"
            className="absolute inset-0 bg-slate-900/40"
            onClick={() => setIsMobileOpen(false)}
          />
          <div className="absolute inset-x-0 bottom-0 max-h-[88vh] overflow-y-auto rounded-t-md bg-white p-5 shadow-2xl">
            <div className="mb-4 flex justify-end">
              <button
                type="button"
                onClick={() => setIsMobileOpen(false)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-slate-200 text-slate-500"
                aria-label="Cerrar filtros"
              >
                <IoCloseOutline size={20} />
              </button>
            </div>
            {filterContent}
          </div>
        </div>
      )}
    </>
  );
};
