"use client";

import { useForm } from "react-hook-form";
import { createUpdateCategory } from "@/actions";
import { useState, useRef } from "react";
import clsx from "clsx";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  categorySchema,
  type CategoryFormData,
} from "@/lib/schemas/category.schema";
import Image from "next/image";

import {
  IoImageOutline,
  IoCloudUploadOutline,
  IoCloseCircleOutline,
} from "react-icons/io5";
import { useInvalidateAdminCategories } from "@/hooks/useAdminCategoriesQuery";

interface Props {
  category?: {
    id?: string;
    name?: string;
    imageUrl?: string | null;
  } | null;
  onSuccess?: () => void;
}

export const CategoryForm = ({ category, onSuccess }: Props) => {
  const invalidateCategories = useInvalidateAdminCategories();
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const {
    handleSubmit,
    register,
    formState: { errors },
    reset,
  } = useForm<CategoryFormData>({
    resolver: zodResolver(categorySchema),
    mode: "onChange",
    defaultValues: {
      id: category?.id,
      name: category?.name ?? "",
    },
  });

  const handleImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const onSubmit = async (data: CategoryFormData) => {
    setErrorMessage("");
    setIsLoading(true);

    const formData = new FormData();
    if (data.id) formData.append("id", data.id);
    formData.append("name", data.name);
    if (imageFile) formData.append("image", imageFile);

    const { ok, message } = await createUpdateCategory(formData);

    setIsLoading(false);

    if (!ok) {
      setErrorMessage(message || "Error al guardar la categoría");
      return;
    }

    if (!category?.id) {
      reset(); // Limpiar si es nueva
      setImageFile(null);
      setImagePreview(null);
    }

    invalidateCategories();
    if (onSuccess) onSuccess();
  };

  const currentImage = imagePreview ?? category?.imageUrl;

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-6 animate-fade-in"
    >
      <div className="space-y-4">
        {/* Name */}
        <div className="flex flex-col space-y-1.5">
          <label className="text-xs font-bold uppercase tracking-widest text-slate-500">
            Nombre de la Categoría
          </label>
          <input
            type="text"
            className={clsx(
              "w-full p-3.5 border rounded-lg bg-slate-50 focus:bg-white focus:ring-4 transition-all outline-none text-slate-800 text-sm font-medium",
              errors.name
                ? "border-red-300 focus:border-red-400 focus:ring-red-50"
                : "border-slate-200 focus:border-primary-400 focus:ring-primary-50",
            )}
            placeholder="Ej: Calzado, Accesorios, Ropa de Invierno..."
            {...register("name")}
          />
          {errors.name && (
            <span className="text-red-500 text-xs font-medium">
              {errors.name.message}
            </span>
          )}
        </div>

        {/* Image Upload Dropzone */}
        <div className="flex flex-col space-y-1.5">
          <label className="text-xs font-bold uppercase tracking-widest text-slate-500 flex justify-between items-center">
            <span>Imagen (Opcional)</span>
            {currentImage && (
              <span className="text-primary-600 text-[10px] font-bold">
                Imagen seleccionada
              </span>
            )}
          </label>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleImage}
          />

          {currentImage ? (
            <div className="relative w-full aspect-video md:aspect-[21/9] rounded-lg border-2 border-slate-200 overflow-hidden bg-slate-100 group">
              <Image
                src={currentImage}
                alt="Preview"
                fill
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="bg-white/90 hover:bg-white text-slate-800 font-bold text-xs px-4 py-2 rounded-md shadow-lg transition-colors flex items-center gap-2"
                >
                  <IoCloudUploadOutline size={16} /> Cambiar
                </button>
                <button
                  type="button"
                  onClick={removeImage}
                  className="bg-red-500/90 hover:bg-red-600 text-white font-bold text-xs px-4 py-2 rounded-md shadow-lg transition-colors flex items-center gap-2"
                >
                  <IoCloseCircleOutline size={16} /> Quitar
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full py-10 px-4 rounded-lg border-2 border-dashed border-slate-300 hover:border-primary-400 bg-slate-50 hover:bg-primary-50/50 transition-all group flex flex-col items-center justify-center gap-3"
            >
              <div className="w-12 h-12 bg-white rounded-full shadow-sm flex items-center justify-center text-slate-400 group-hover:text-primary-500 group-hover:scale-110 transition-all">
                <IoImageOutline size={24} />
              </div>
              <div className="text-center">
                <p className="text-sm font-bold text-slate-600 group-hover:text-primary-700">
                  Haz clic para subir una imagen
                </p>
                <p className="text-xs text-slate-400 mt-1">
                  Recomendado: 800x600px (JPG, PNG o WebP)
                </p>
              </div>
            </button>
          )}
        </div>
      </div>

      {errorMessage && (
        <div className="p-4 bg-red-50 text-red-700 rounded-lg text-sm font-medium border border-red-100 flex items-center gap-2">
          <IoCloseCircleOutline size={20} />
          {errorMessage}
        </div>
      )}

      <div className="flex justify-center pt-4 border-t border-slate-100">
        <button
          type="submit"
          disabled={isLoading}
          className={clsx(
            "btn-primary px-8 py-3 w-full md:w-auto flex items-center justify-center min-w-[140px] shadow-primary-200 hover:shadow-primary-300 transition-all",
            isLoading && "btn-disabled",
          )}
        >
          {isLoading ? (
            <span className="flex items-center gap-2">
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Guardando...
            </span>
          ) : category?.id ? (
            "Actualizar Categoría"
          ) : (
            "Crear Categoría"
          )}
        </button>
      </div>
    </form>
  );
};
