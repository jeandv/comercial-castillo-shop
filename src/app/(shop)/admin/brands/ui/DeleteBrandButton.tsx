"use client";

import { useState } from "react";
import { deleteBrand } from "@/actions";
import { IoTrashOutline, IoCloseOutline } from "react-icons/io5";
import { useUIStore } from "@/store";

interface Props {
  brandId: string;
  brandName: string;
  productCount: number;
}

export const DeleteBrandButton = ({
  brandId,
  brandName,
  productCount,
}: Props) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const setAdminProcessing = useUIStore((state) => state.setAdminProcessing);

  const handleDelete = async () => {
    setAdminProcessing("loading");
    const { ok, message } = await deleteBrand(brandId);
    if (ok) {
      setAdminProcessing("success");
      setIsModalOpen(false);
    } else {
      setAdminProcessing("error");
      alert(message);
    }
  };

  return (
    <>
      <button
        onClick={() => setIsModalOpen(true)}
        title="Eliminar marca"
        className="p-2 rounded-md text-slate-400 hover:text-red-500 hover:bg-red-50 transition-all duration-200"
      >
        <IoTrashOutline size={18} />
      </button>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm animate-fade-in"
            onClick={() => setIsModalOpen(false)}
          />
          <div className="relative w-full max-w-sm bg-white rounded-md shadow-2xl animate-slide-up p-8 text-center space-y-5">
            <div className="mx-auto w-14 h-14 bg-red-50 rounded-md flex items-center justify-center">
              <IoTrashOutline size={28} className="text-red-500" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                ¿Eliminar marca?
              </h3>
              <p className="text-sm text-slate-500 mt-2">
                Vas a eliminar{" "}
                <span className="font-bold text-slate-800">{brandName}</span>.
                {productCount > 0 && (
                  <span className="block mt-1 text-amber-600 font-medium break-words whitespace-pre-wrap">
                    Los {productCount} producto{productCount !== 1 ? "s" : ""}{" "}
                    de esta marca quedarán sin marca asignada.
                  </span>
                )}
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setIsModalOpen(false)}
                className="flex-1 py-3 rounded-md border-2 border-slate-200 text-slate-600 font-bold hover:bg-slate-50 transition-all text-sm"
              >
                <IoCloseOutline className="inline mr-1" size={16} />
                Cancelar
              </button>
              <button
                onClick={handleDelete}
                className="flex-1 py-3 rounded-md bg-red-500 text-white font-bold hover:bg-red-600 transition-all text-sm shadow-sm"
              >
                Sí, eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
