"use client";

import { useState } from "react";
import Link from "next/link";
import type { CSSProperties } from "react";
import { IoGridOutline, IoChevronDownOutline } from "react-icons/io5";
import clsx from "clsx";

import { useCategoriesQuery } from "@/hooks/useCatalogQueries";

const MAX_CATEGORIES = 6;

interface CategorySelectorProps {
  selectedId: string;
  onSelect: (id: string) => void;
}

export function CategorySelector({ selectedId, onSelect }: CategorySelectorProps) {
  const [open, setOpen] = useState(false);
  const { data = [] } = useCategoriesQuery();
  const categories = data.slice(0, MAX_CATEGORIES);

  const selectedName =
    categories.find((c) => c.id === selectedId)?.name ?? "Categorías";

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={clsx(
          "flex h-full items-center gap-1.5 rounded-md border px-3 text-xs font-semibold transition-[background-color,border-color,color,transform] duration-150 ease-[var(--ease-out-emil)]",
          "bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-primary-300 hover:text-primary-600",
          "active:scale-[0.98]",
          open && "border-primary-300 text-primary-600 bg-primary-50",
          selectedId && "border-primary-400 text-primary-600 bg-primary-50"
        )}
        aria-expanded={open}
        aria-haspopup="listbox"
      >
        <IoGridOutline size={14} />
        <span className="hidden sm:inline max-w-[80px] truncate">{selectedName}</span>
        <IoChevronDownOutline
          size={12}
          className={clsx("transition-transform duration-200", open && "rotate-180")}
        />
      </button>

      {open && (
        <div
          className="motion-panel absolute left-0 top-full z-[60] mt-1.5 w-52 rounded-md border border-slate-100 bg-white py-1.5 shadow-xl shadow-slate-200/60"
          style={{ "--motion-origin": "top left" } as CSSProperties}
          role="listbox"
        >
          {/* "Todas" → /categories */}
          <Link
            href="/categories"
            onClick={() => {
              onSelect("");
              setOpen(false);
            }}
            className={clsx(
              "flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-sm transition-colors duration-150 ease-[var(--ease-out-emil)] hover:bg-primary-50 hover:text-primary-600",
              !selectedId
                ? "font-semibold text-primary-600 bg-primary-50/50"
                : "text-slate-700"
            )}
            role="option"
            aria-selected={!selectedId}
          >
            <span className="w-5 h-5 flex items-center justify-center rounded bg-primary-100 text-primary-600 text-[10px] font-black">
              ✦
            </span>
            Ver todas
          </Link>

          <div className="my-1 border-t border-slate-100" />

          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                onSelect(cat.id === selectedId ? "" : cat.id);
                setOpen(false);
              }}
              className={clsx(
                "flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-sm transition-colors duration-150 ease-[var(--ease-out-emil)] hover:bg-primary-50 hover:text-primary-600",
                selectedId === cat.id
                  ? "font-semibold text-primary-600 bg-primary-50/50"
                  : "text-slate-700"
              )}
              role="option"
              aria-selected={selectedId === cat.id}
            >
              <span
                className={clsx(
                  "w-5 h-5 flex items-center justify-center rounded text-[10px] font-bold flex-shrink-0 transition-colors",
                  selectedId === cat.id
                    ? "bg-primary-600 text-white"
                    : "bg-slate-100 text-slate-500"
                )}
              >
                {cat.name.charAt(0).toUpperCase()}
              </span>
              {cat.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
