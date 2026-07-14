"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { IoChevronDownOutline } from "react-icons/io5";

const sortOptions = [
  { label: "Más relevantes", value: "" },
  { label: "Menor precio", value: "low-price" },
  { label: "Mayor precio", value: "high-price" },
];

export const SortSelector = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();

  const currentSort = searchParams.get("sort") || "";

  const onSortChange = (value: string) => {
    const params = new URLSearchParams(searchParams);
    if (value) {
      params.set("sort", value);
    } else {
      params.delete("sort");
    }
    params.set("page", "1"); // Reset pagination on sort change

    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  return (
    <div className="flex items-center space-x-2">
      <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">
        Ordenar por:
      </span>
      <div className="relative group">
        <select
          value={currentSort}
          onChange={(e) => onSortChange(e.target.value)}
          className="cursor-pointer appearance-none rounded-md border border-slate-200 bg-white px-4 py-2 pr-10 text-sm font-semibold text-slate-700 transition-[border-color,box-shadow] duration-150 ease-[var(--ease-out-emil)] hover:border-primary-400 focus:outline-none focus:ring-4 focus:ring-primary-50"
        >
          {sortOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <IoChevronDownOutline
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition-colors duration-150 ease-[var(--ease-out-emil)] group-hover:text-primary-500"
          size={16}
        />
      </div>
    </div>
  );
};
