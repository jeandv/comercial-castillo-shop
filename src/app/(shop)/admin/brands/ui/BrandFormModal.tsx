"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import { createUpdateBrand } from "@/actions";
import {
  IoCloudUploadOutline,
  IoImageOutline,
  IoCloseOutline,
  IoPricetagOutline,
} from "react-icons/io5";
import { useUIStore } from "@/store";

interface Brand {
  id?: string;
  name?: string;
  logoUrl?: string;
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
  brand?: Brand | null;
}

export const BrandFormModal = ({ isOpen, onClose, brand }: Props) => {
  const setAdminProcessing = useUIStore((state) => state.setAdminProcessing);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [name, setName] = useState(brand?.name ?? "");
  const [error, setError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dragDepthRef = useRef(0);

  const isEditing = !!brand?.id;

  const handleFile = (file: File) => {
    if (!file.type.startsWith("image/")) return;
    setLogoFile(file);
    setLogoPreview(URL.createObjectURL(file));
  };

  const onDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    dragDepthRef.current += 1;
    setIsDragging(true);
  };
  const onDragOver = (e: React.DragEvent) => e.preventDefault();
  const onDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    dragDepthRef.current -= 1;
    if (dragDepthRef.current <= 0) {
      dragDepthRef.current = 0;
      setIsDragging(false);
    }
  };
  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    dragDepthRef.current = 0;
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!name.trim()) {
      setError("El nombre es obligatorio");
      return;
    }
    if (!isEditing && !logoFile) {
      setError("El logo es obligatorio");
      return;
    }

    setAdminProcessing("loading");
    const formData = new FormData();
    if (brand?.id) formData.append("id", brand.id);
    formData.append("name", name.trim());
    if (logoFile) formData.append("logo", logoFile);

    const result = await createUpdateBrand(formData);

    if (!result.ok) {
      setAdminProcessing("error");
      setError(result.message ?? "Error al guardar");
      return;
    }

    setAdminProcessing("success");
    handleClose();
  };

  const handleClose = () => {
    setLogoFile(null);
    setLogoPreview(null);
    setName(brand?.name ?? "");
    setError("");
    dragDepthRef.current = 0;
    setIsDragging(false);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm animate-fade-in"
        onClick={handleClose}
      />

      {/* Modal */}
      <div className="relative w-full max-w-md bg-white rounded-md shadow-2xl animate-slide-up overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-8 py-6 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <span className="p-2 bg-primary-50 text-primary-600 rounded-md">
              <IoPricetagOutline size={20} />
            </span>
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                {isEditing ? "Editar Marca" : "Nueva Marca"}
              </h2>
              <p className="text-xs text-slate-400">
                {isEditing
                  ? "Actualiza el nombre o logo"
                  : "Agrega nombre y logo de la marca"}
              </p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="p-2 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <IoCloseOutline size={22} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          {/* Name */}
          <div className="flex flex-col space-y-2">
            <label className="text-xs font-bold uppercase tracking-widest text-slate-400">
              Nombre de la Marca
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nike, Apple, Sony..."
              className="p-3 border border-slate-200 rounded-md bg-slate-50 focus:bg-white focus:border-primary-300 focus:ring-4 focus:ring-primary-50 transition-all outline-none text-slate-900 font-medium"
              autoFocus
            />
          </div>

          {/* Logo Upload */}
          <div className="flex flex-col space-y-2">
            <label className="text-xs font-bold uppercase tracking-widest text-slate-400">
              Logo{" "}
              {isEditing && (
                <span className="text-slate-300 font-normal normal-case">
                  (dejar vacío para mantener el actual)
                </span>
              )}
            </label>

            {/* Preview */}
            {(logoPreview || (isEditing && brand?.logoUrl && !logoPreview)) && (
              <div className="flex items-center justify-center h-24 bg-slate-50 rounded-md border border-slate-200 mb-2">
                <Image
                  src={logoPreview ?? brand?.logoUrl ?? ""}
                  alt="Preview logo"
                  width={160}
                  height={80}
                  className="object-contain max-h-20 w-auto"
                  unoptimized={!!logoPreview}
                />
              </div>
            )}

            {/* Dropzone */}
            <div
              role="button"
              tabIndex={0}
              onClick={() => fileInputRef.current?.click()}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ")
                  fileInputRef.current?.click();
              }}
              onDragEnter={onDragEnter}
              onDragOver={onDragOver}
              onDragLeave={onDragLeave}
              onDrop={onDrop}
              className={[
                "group relative rounded-md border-2 border-dashed p-5 transition-colors duration-200 cursor-pointer outline-none",
                "focus-visible:ring-4 focus-visible:ring-primary-100 focus-visible:border-primary-300",
                isDragging
                  ? "border-primary-400 bg-primary-50/60"
                  : "border-slate-200 bg-slate-50/60 hover:bg-slate-50 hover:border-slate-300",
              ].join(" ")}
            >
              <div className="flex items-center gap-3">
                <div
                  className={[
                    "h-10 w-10 rounded-md flex items-center justify-center border bg-white shadow-sm transition-colors",
                    isDragging
                      ? "border-primary-200 text-primary-600"
                      : "border-slate-200 text-slate-500",
                  ].join(" ")}
                >
                  {isDragging ? (
                    <IoCloudUploadOutline size={20} />
                  ) : (
                    <IoImageOutline size={20} />
                  )}
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-800">
                    {isDragging
                      ? "Suelta el logo"
                      : logoFile
                        ? logoFile.name
                        : "Arrastra o haz click"}
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    PNG, SVG, WEBP — Fondo transparente ideal
                  </p>
                </div>
              </div>
              {isDragging && (
                <div className="pointer-events-none absolute inset-1 rounded-md border border-primary-200 bg-primary-600/5 animate-pulse" />
              )}
            </div>

            <input
              ref={fileInputRef}
              type="file"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleFile(f);
                e.target.value = "";
              }}
              accept="image/*"
              className="sr-only"
            />
          </div>

          {/* Error */}
          {error && (
            <p className="text-sm text-red-500 font-medium bg-red-50 border border-red-100 rounded-md px-4 py-3">
              {error}
            </p>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={handleClose}
              className="flex-1 py-3 px-6 rounded-md border-2 border-slate-200 text-slate-600 font-bold hover:bg-slate-50 hover:border-slate-300 transition-all text-sm"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex-1 btn-primary py-3 shadow-primary-200 hover:shadow-primary-300 transition-all font-bold text-sm"
            >
              {isEditing ? "Actualizar" : "Crear Marca"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
