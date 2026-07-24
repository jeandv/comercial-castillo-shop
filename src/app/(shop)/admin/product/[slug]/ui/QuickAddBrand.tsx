"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  IoAddOutline,
  IoCheckmarkOutline,
  IoCloseOutline,
} from "react-icons/io5";
import { createUpdateBrand } from "@/actions";
import { useUIStore } from "@/store";

interface Props {
  onCreated?: (brandId: string) => void;
}

export const QuickAddBrand = ({ onCreated }: Props) => {
  const router = useRouter();
  const [isAdding, setIsAdding] = useState(false);
  const [name, setName] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const setAdminProcessing = useUIStore((state) => state.setAdminProcessing);

  const onAddBrand = async () => {
    if (name.trim().length < 2) return;
    setIsLoading(true);
    setAdminProcessing("loading");
    setError("");

    const formData = new FormData();
    formData.append("name", name.trim());
    // Sin logo: la marca se crea con la imagen por defecto y se completa
    // después desde el panel de marcas.
    formData.append("allowPlaceholderLogo", "true");

    const result = await createUpdateBrand(formData);

    setIsLoading(false);

    if (!result.ok) {
      setError(result.message || "Error");
      setAdminProcessing("error");
      return;
    }

    setAdminProcessing("success");
    setName("");
    setIsAdding(false);

    if (result.brand) onCreated?.(result.brand.id);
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
        Crear Nueva Marca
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
              e.key === "Enter" && (e.preventDefault(), onAddBrand())
            }
            placeholder="Ej: Samsung"
            className="flex-grow p-2 text-sm border border-slate-200 rounded-md focus:ring-4 focus:ring-primary-50 focus:border-primary-300 outline-none transition-all"
          />
          <button
            type="button"
            onClick={onAddBrand}
            disabled={isLoading || name.trim().length < 2}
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
        <p className="text-[10px] text-slate-400 italic">
          Se crea con un logo provisional. Podés subir el definitivo desde
          Gestión de Marcas.
        </p>
        {error && (
          <span className="text-[10px] text-red-500 font-bold">{error}</span>
        )}
      </div>
    </div>
  );
};
