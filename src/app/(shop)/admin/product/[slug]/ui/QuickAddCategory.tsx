"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  IoAddOutline,
  IoCheckmarkOutline,
  IoCloseOutline,
} from "react-icons/io5";
import { createUpdateCategory } from "@/actions";
import { useUIStore } from "@/store";
import { useInvalidateAdminCategories } from "@/hooks/useAdminCategoriesQuery";

interface Props {
  onCreated?: (categoryId: string) => void;
}

export const QuickAddCategory = ({ onCreated }: Props) => {
  const router = useRouter();
  const [isAdding, setIsAdding] = useState(false);
  const [name, setName] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const invalidateCategories = useInvalidateAdminCategories();
  const setAdminProcessing = useUIStore((state) => state.setAdminProcessing);

  const onAddCategory = async () => {
    if (name.trim().length < 3) return;
    setIsLoading(true);
    setAdminProcessing("loading");
    setError("");

    const formData = new FormData();
    formData.append("name", name.trim());

    const result = await createUpdateCategory(formData);

    setIsLoading(false);

    if (!result.ok) {
      setError(result.message || "Error");
      setAdminProcessing("error");
      return;
    }

    setAdminProcessing("success");
    setName("");
    setIsAdding(false);
    invalidateCategories();

    if (result.category) onCreated?.(result.category.id);
    router.refresh();
  };

  if (!isAdding) {
    return (
      <button
        type="button"
        onClick={() => setIsAdding(true)}
        className="flex items-center gap-2 text-xs font-bold text-primary-600 hover:text-primary-700 transition-colors mt-2 group"
      >
        <div className="p-1 bg-primary-50 rounded-md group-hover:bg-primary-100 transition-colors">
          <IoAddOutline size={16} />
        </div>
        Crear Nueva Categoría
      </button>
    );
  }

  return (
    <div className="mt-3 p-4 bg-slate-50 rounded-md border border-slate-200 animate-fade-in">
      <div className="flex flex-col gap-3">
        <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
          Nuevo Nombre
        </label>
        <div className="flex gap-2">
          <input
            autoFocus
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) =>
              e.key === "Enter" && (e.preventDefault(), onAddCategory())
            }
            placeholder="Ej: Calzado"
            className="flex-grow p-2 text-sm border border-slate-200 rounded-md focus:ring-4 focus:ring-primary-50 focus:border-primary-300 outline-none transition-all"
          />
          <button
            type="button"
            onClick={onAddCategory}
            disabled={isLoading || name.trim().length < 3}
            className="p-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 disabled:opacity-50 transition-all font-bold"
          >
            {isLoading ? "..." : <IoCheckmarkOutline size={20} />}
          </button>
          <button
            type="button"
            onClick={() => {
              setIsAdding(false);
              setName("");
              setError("");
            }}
            className="p-2 bg-white border border-slate-200 text-slate-400 rounded-md hover:bg-slate-100 transition-all text-sm font-bold"
          >
            <IoCloseOutline size={20} />
          </button>
        </div>
        {error && (
          <span className="text-[10px] text-red-500 font-bold">{error}</span>
        )}
      </div>
    </div>
  );
};
