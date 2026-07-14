"use client";

import { Category } from "@/interfaces";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import {
  IoSearchOutline,
  IoFilterOutline,
  IoSwapVerticalOutline,
} from "react-icons/io5";
import { Suspense, useState, useEffect } from "react";

interface Props {
  categories: Category[];
}

const sortOptions = [
  { label: "Más recientes", value: "newest" },
  { label: "Más antiguos", value: "oldest" },
  { label: "Menor Stock", value: "low-stock" },
  { label: "Mayor Stock", value: "high-stock" },
  { label: "Precio: Menor a Mayor", value: "low-price" },
  { label: "Precio: Mayor a Menor", value: "high-price" },
];

const AdminProductFiltersContent = ({ categories }: Props) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();

  const [searchTerm, setSearchTerm] = useState(searchParams.get("query") || "");

  // Debounce: espera 400ms antes de disparar la navegación
  useEffect(() => {
    const timeout = setTimeout(() => {
      handleFilterChange("query", searchTerm);
    }, 400);
    return () => clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchTerm]);

  const handleFilterChange = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams);
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    params.set("page", "1");
    router.replace(`${pathname}?${params.toString()}`);
  };

  return (
    <div className="bg-white p-6 rounded-md shadow-premium border border-slate-100 mb-8 animate-fade-in">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Search */}
        <div className="relative">
          <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-2 block">
            Buscar Producto
          </label>
          <div className="relative">
            <IoSearchOutline
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Nombre, slug o tag..."
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-md text-sm focus:bg-white focus:border-primary-300 focus:ring-4 focus:ring-primary-50 outline-none transition-all"
            />
          </div>
        </div>

        {/* Category Filter */}
        <div>
          <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-2 block">
            Categoría
          </label>
          <div className="relative group">
            <IoFilterOutline
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary-500 transition-colors"
            />
            <select
              defaultValue={searchParams.get("categoryId") || ""}
              onChange={(e) => handleFilterChange("categoryId", e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-md text-sm focus:bg-white focus:border-primary-300 focus:ring-4 focus:ring-primary-50 outline-none transition-all appearance-none cursor-pointer font-medium text-slate-700"
            >
              <option value="">Todas las categorías</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Sort selector */}
        <div>
          <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-2 block">
            Ordenar por
          </label>
          <div className="relative group">
            <IoSwapVerticalOutline
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary-500 transition-colors"
            />
            <select
              defaultValue={searchParams.get("sort") || "newest"}
              onChange={(e) => handleFilterChange("sort", e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-md text-sm focus:bg-white focus:border-primary-300 focus:ring-4 focus:ring-primary-50 outline-none transition-all appearance-none cursor-pointer font-medium text-slate-700"
            >
              {sortOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>
    </div>
  );
};

export const AdminProductFilters = (props: Props) => (
  <Suspense
    fallback={
      <div className="h-32 bg-slate-50 rounded-md animate-pulse mb-8" />
    }
  >
    <AdminProductFiltersContent {...props} />
  </Suspense>
);
