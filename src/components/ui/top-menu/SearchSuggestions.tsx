"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { IoFlameOutline } from "react-icons/io5";

import { currencyFormat } from "@/utils";
import type { MostSearchedProduct } from "@/actions/product/get-most-searched-products";
import type { SearchSuggestion } from "@/actions/product/get-search-suggestions";

interface SearchSuggestionsProps {
  suggestions: SearchSuggestion[];
  trending: MostSearchedProduct[];
  query: string;
  isLoading: boolean;
  onSelect: (term: string) => void;
}

function calcFinalPrice(price: number, discount: number | null, discountEndsAt: Date | null) {
  const active =
    discount && discount > 0 && discountEndsAt && new Date(discountEndsAt) > new Date();
  return active ? price - price * (discount! / 100) : price;
}

export function SearchSuggestions({
  suggestions,
  trending,
  query,
  isLoading,
  onSelect,
}: SearchSuggestionsProps) {
  const [activeIndex, setActiveIndex] = useState(-1);
  const listRef = useRef<HTMLUListElement>(null);

  const items = query.trim().length >= 2 ? suggestions : [];
  const showTrending = !query.trim() && trending.length > 0;

  if (isLoading) {
    return (
      <div className="p-4 space-y-2">
        {[1, 2, 3].map((i) => (
          <div key={i} className="flex items-center gap-3 animate-pulse">
            <div className="w-10 h-10 rounded-md bg-slate-100 flex-shrink-0" />
            <div className="flex-1 space-y-1.5">
              <div className="h-3 bg-slate-100 rounded w-3/4" />
              <div className="h-2.5 bg-slate-100 rounded w-1/3" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (items.length === 0 && !showTrending) {
    if (query.trim().length >= 2) {
      return (
        <div className="px-4 py-6 text-center">
          <p className="text-sm text-slate-400">
            Sin resultados para{" "}
            <span className="font-semibold text-slate-600">&quot;{query}&quot;</span>
          </p>
          <p className="text-xs text-slate-400 mt-1">
            Intentá con otra palabra o usá la búsqueda avanzada
          </p>
        </div>
      );
    }
    return null;
  }

  return (
    <div>
      {/* Suggestions list (when typing) */}
      {items.length > 0 && (
        <div>
          <p className="px-4 pt-3 pb-1.5 text-[10px] font-bold uppercase tracking-widest text-slate-400">
            Sugerencias
          </p>
          <ul ref={listRef} role="listbox" className="divide-y divide-slate-50">
            {items.map((item, idx) => {
              const finalPrice = calcFinalPrice(item.price, item.discount, item.discountEndsAt);
              const hasDiscount =
                item.discount &&
                item.discount > 0 &&
                item.discountEndsAt &&
                new Date(item.discountEndsAt) > new Date();

              return (
                <li
                  key={item.id}
                  role="option"
                  aria-selected={activeIndex === idx}
                  className="motion-list-item"
                  style={{ "--motion-delay": `${idx * 30}ms` } as CSSProperties}
                >
                  <Link
                    href={`/product/${item.slug}`}
                    onClick={() => onSelect(item.title)}
                    className="group flex items-center gap-3 px-4 py-2.5 transition-colors duration-150 ease-[var(--ease-out-emil)] hover:bg-slate-50"
                  >
                    {item.image && (
                      <div className="flex-shrink-0 w-10 h-10 rounded-md overflow-hidden border border-slate-100 bg-white">
                        <Image
                          src={item.image}
                          alt={item.title}
                          width={40}
                          height={40}
                          className="object-cover transition-transform duration-300 ease-[var(--ease-out-emil)] group-hover:scale-105"
                        />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="line-clamp-1 text-sm font-medium text-slate-700 transition-colors duration-150 ease-[var(--ease-out-emil)] group-hover:text-primary-600">
                        {item.title}
                      </p>
                      <div className="flex items-center gap-2 mt-0.5">
                        {item.categoryName && (
                          <span className="text-[10px] text-slate-400">
                            {item.categoryName}
                          </span>
                        )}
                        {item.brandName && item.categoryName && (
                          <span className="text-[10px] text-slate-300">·</span>
                        )}
                        {item.brandName && (
                          <span className="text-[10px] text-slate-400">
                            {item.brandName}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex-shrink-0 text-right">
                      {hasDiscount ? (
                        <div className="flex flex-col items-end leading-tight">
                          <span className="text-[10px] text-slate-400 line-through">
                            {currencyFormat(item.price)}
                          </span>
                          <div className="flex items-center gap-1">
                            <span className="text-xs font-bold text-red-600">
                              {currencyFormat(finalPrice)}
                            </span>
                            <span className="bg-red-50 text-red-500 text-[8px] font-black px-1 py-0.5 rounded border border-red-100 uppercase">
                              -{item.discount}%
                            </span>
                          </div>
                        </div>
                      ) : (
                        <span className="text-xs font-semibold text-primary-600">
                          {currencyFormat(item.price)}
                        </span>
                      )}
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* Trending / Most Sold (when empty query) */}
      {showTrending && (
        <div>
          <div className="flex items-center gap-2 px-4 pt-3 pb-1.5">
            <IoFlameOutline size={14} className="text-orange-500" />
            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
              Más vendidos
            </p>
          </div>
          <ul className="divide-y divide-slate-50">
            {trending.map((item, idx) => {
              const finalPrice = calcFinalPrice(item.price, item.discount, item.discountEndsAt);
              const hasDiscount =
                item.discount &&
                item.discount > 0 &&
                item.discountEndsAt &&
                new Date(item.discountEndsAt) > new Date();

              return (
                <li
                  key={item.id}
                  className="motion-list-item"
                  style={{ "--motion-delay": `${idx * 30}ms` } as CSSProperties}
                >
                  <Link
                    href={`/product/${item.slug}`}
                    onClick={() => onSelect(item.title)}
                    className="group flex items-center gap-3 px-4 py-2.5 transition-colors duration-150 ease-[var(--ease-out-emil)] hover:bg-slate-50"
                  >
                    <span className="flex-shrink-0 w-5 h-5 flex items-center justify-center rounded-full bg-slate-100 text-[10px] font-black text-slate-400">
                      {idx + 1}
                    </span>
                    {item.image && (
                      <div className="flex-shrink-0 w-9 h-9 rounded-md overflow-hidden border border-slate-100 bg-white">
                        <Image
                          src={item.image}
                          alt={item.title}
                          width={36}
                          height={36}
                          className="object-cover transition-transform duration-300 ease-[var(--ease-out-emil)] group-hover:scale-105"
                        />
                      </div>
                    )}
                    <p className="line-clamp-1 flex-1 text-sm font-medium text-slate-700 transition-colors duration-150 ease-[var(--ease-out-emil)] group-hover:text-primary-600">
                      {item.title}
                    </p>
                    <div className="flex-shrink-0 text-right">
                      {hasDiscount ? (
                        <div className="flex flex-col items-end leading-tight">
                          <span className="text-[10px] text-slate-400 line-through">
                            {currencyFormat(item.price)}
                          </span>
                          <span className="text-xs font-bold text-red-600">
                            {currencyFormat(finalPrice)}
                          </span>
                        </div>
                      ) : (
                        <span className="text-xs font-semibold text-primary-600">
                          {currencyFormat(item.price)}
                        </span>
                      )}
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
