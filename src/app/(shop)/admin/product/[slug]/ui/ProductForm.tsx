"use client";

import { useState, useEffect, useRef } from "react";
import { Controller } from "react-hook-form";
import {
  Category,
  Product,
  ProductImage as ProductWithImage,
} from "@/interfaces";
import { Brand } from "@/interfaces";
import { deleteProductImage } from "@/actions";
import { ProductImage } from "@/components";
import {
  IoAddCircleOutline,
  IoTrashOutline,
  IoArchiveOutline,
  IoEyeOutline,
  IoCloudUploadOutline,
  IoImageOutline,
  IoPricetagOutline,
} from "react-icons/io5";
import { QuickAddCategory } from "./QuickAddCategory";
import { QuickAddBrand } from "./QuickAddBrand";
import { useProductForm } from "@/hooks/useProductForm";
import { RichTextEditor } from "@/components/admin/RichTextEditor";
import { deleteProduct, restoreProduct } from "@/actions";
import { ConfirmationModal } from "@/components/ui/modal/ConfirmationModal";
import { useRouter } from "next/navigation";
import { useUIStore } from "@/store";
import Image from "next/image";
import type { ExchangeRateQuote } from "@/interfaces";
import { bolivarFormat, usdToBolivares } from "@/utils";
import { useInvalidateAdminProducts } from "@/hooks/useAdminProductsQuery";

interface Props {
  product: Partial<Product> & { ProductImage?: ProductWithImage[] };
  categories: Category[];
  brands: Brand[];
  exchangeQuote?: ExchangeRateQuote | null;
}

export const ProductForm = ({
  product,
  categories,
  brands,
  exchangeQuote,
}: Props) => {
  const router = useRouter();
  const invalidateProducts = useInvalidateAdminProducts();
  const setAdminProcessing = useUIStore((state) => state.setAdminProcessing);
  const {
    register,
    handleSubmit,
    formState: { errors },
    fields,
    append,
    remove,
    onSubmit,
    setValue,
    watch,
    control,
  } = useProductForm(product);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const dragDepthRef = useRef(0);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [pendingCategoryId, setPendingCategoryId] = useState<string | null>(
    null,
  );
  const [pendingBrandId, setPendingBrandId] = useState<string | null>(null);

  // El <select> es no controlado: sólo acepta el valor una vez que router.refresh()
  // trajo la lista con el ítem recién creado. Antes de eso el DOM lo descarta.
  useEffect(() => {
    if (!pendingCategoryId) return;
    if (!categories.some((c) => c.id === pendingCategoryId)) return;

    setValue("categoryId", pendingCategoryId, { shouldValidate: true });
    setPendingCategoryId(null);
  }, [categories, pendingCategoryId, setValue]);

  useEffect(() => {
    if (!pendingBrandId) return;
    if (!brands.some((b) => b.id === pendingBrandId)) return;

    setValue("brandId", pendingBrandId, { shouldValidate: true });
    setPendingBrandId(null);
  }, [brands, pendingBrandId, setValue]);

  useEffect(() => {
    // Generate previews
    const previews = selectedFiles.map((file) => URL.createObjectURL(file));
    setImagePreviews(previews);

    // Cleanup: revoke URLs when component unmounts or before next effect run
    return () => {
      previews.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [selectedFiles]);

  const isAcceptedImage = (file: File) => {
    // Same intent as <input accept>, but enforced for DnD too.
    return (
      file.type === "image/png" ||
      file.type === "image/jpeg" ||
      file.type === "image/avif" ||
      file.type === "image/webp" ||
      file.type === "image/jpg" ||
      file.type === "image/jfif"
    );
  };

  const mergeUniqueFiles = (prev: File[], next: File[]) => {
    const seen = new Set(
      prev.map((f) => `${f.name}:${f.size}:${f.lastModified}`),
    );
    const deduped = next.filter(
      (f) => !seen.has(`${f.name}:${f.size}:${f.lastModified}`),
    );
    return [...prev, ...deduped];
  };

  const addFiles = (files: File[]) => {
    const accepted = files.filter(isAcceptedImage);
    if (accepted.length === 0) return;

    setSelectedFiles((prev) => {
      const merged = mergeUniqueFiles(prev, accepted);
      setValue("images", merged, { shouldDirty: true, shouldTouch: true });
      return merged;
    });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    addFiles(Array.from(e.target.files));
    // Reset input to allow selecting same file again if removed
    e.target.value = "";
  };

  const onDropzoneClick = () => {
    fileInputRef.current?.click();
  };

  const onDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragDepthRef.current += 1;
    setIsDragging(true);
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const onDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragDepthRef.current -= 1;
    if (dragDepthRef.current <= 0) {
      dragDepthRef.current = 0;
      setIsDragging(false);
    }
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragDepthRef.current = 0;
    setIsDragging(false);

    const droppedFiles = Array.from(e.dataTransfer.files ?? []);
    addFiles(droppedFiles);
  };

  const removeFile = (index: number) => {
    const updatedFiles = selectedFiles.filter((_, i) => i !== index);
    setSelectedFiles(updatedFiles);
    setValue("images", updatedFiles);
  };

  const handleDelete = async () => {
    if (!product.id) return;

    setAdminProcessing("loading");
    const { ok, message } = await deleteProduct(product.id);

    if (ok) {
      setAdminProcessing("success");
      invalidateProducts();
      router.replace("/admin/products");
    } else {
      setAdminProcessing("error");
      alert(message);
    }
  };

  const handleRestore = async () => {
    if (!product.id) return;

    setAdminProcessing("loading");
    const { ok, message } = await restoreProduct(product.id);

    if (ok) {
      setAdminProcessing("success");
      invalidateProducts();
      setIsDeleteModalOpen(false);
    } else {
      setAdminProcessing("error");
      alert(message);
    }
  };

  const hasOrders = ((product as any)._count?.OrderItem ?? 0) > 0;
  const isActive = product.isActive ?? true;

  const modalConfig = !isActive
    ? {
        title: "¿Restaurar producto?",
        message: `¿Querés volver a mostrar "${product.title}" en la tienda pública?`,
        confirmText: "Sí, restaurar",
        variant: "info" as const,
        icon: <IoEyeOutline size={48} />,
        action: handleRestore,
      }
    : hasOrders
      ? {
          title: "¿Archivar producto?",
          message: `Este producto tiene ventas registradas y no puede eliminarse físicamente. Se moverá a la sección de archivos.`,
          confirmText: "Sí, archivar",
          variant: "warning" as const,
          icon: <IoArchiveOutline size={48} />,
          action: handleDelete,
        }
      : {
          title: "¿Eliminar producto?",
          message: `¿Estás seguro de que querés eliminar definitivamente "${product.title}"? Esta acción no se puede deshacer.`,
          confirmText: "Sí, eliminar",
          variant: "danger" as const,
          icon: <IoTrashOutline size={48} />,
          action: handleDelete,
        };

  const onSlugPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pastedText = e.clipboardData.getData("text");
    const currentSlug = watch("slug") || "";

    const slugifiedPasted = pastedText
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "");

    if (!slugifiedPasted) return;

    const finalSlug = currentSlug
      ? `${currentSlug}-${slugifiedPasted}`.replace(/-+/g, "-")
      : slugifiedPasted;

    setValue("slug", finalSlug, { shouldValidate: true });
  };

  const onTagsPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pastedText = e.clipboardData.getData("text");
    const currentTags = watch("tags") || "";

    // Separar lo pegado por espacios, comas o saltos de línea y limpiar
    const formattedPasted = pastedText
      .split(/[\s,\n]+/)
      .filter((tag) => tag.trim().length > 0)
      .join(", ");

    if (!formattedPasted) return;

    // Combinar con lo que ya existe
    const separator =
      currentTags && !currentTags.trim().endsWith(",") ? ", " : " ";
    const finalTags = `${currentTags.trim()}${separator}${formattedPasted}, `;

    setValue("tags", finalTags.trim(), { shouldValidate: true });
  };

  const currentPrice = watch("price") || 0;
  const currentDiscount = watch("discount") || 0;
  const discountAmount = (
    currentPrice *
    (currentDiscount / 100)
  ).toLocaleString("es-ES", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
  const calculatedFinalPrice = (
    currentPrice -
    currentPrice * (currentDiscount / 100)
  ).toLocaleString("es-ES", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
  const finalPriceNumber =
    currentPrice - currentPrice * (currentDiscount / 100);

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="grid pb-20 grid-cols-1 lg:grid-cols-3 gap-8 animate-fade-in"
    >
      {/* Columna Principal - Información Básica */}
      <div className="lg:col-span-2 space-y-6">
        <div className="bg-white p-8 rounded-md shadow-premium border border-slate-100 space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-xl font-bold text-slate-900">
              Configuración General
            </h2>
            <p className="text-sm text-slate-500">
              Detalles principales de tu producto
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex flex-col space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-slate-400">
                Título
              </label>
              <input
                type="text"
                className="p-3 border border-slate-200 rounded-md bg-slate-50 focus:bg-white focus:border-primary-300 focus:ring-4 focus:ring-primary-50 transition-all outline-none"
                placeholder="Nombre del producto"
                {...register("title")}
              />
              {errors.title && (
                <span className="text-red-500 text-xs">
                  {errors.title.message}
                </span>
              )}
            </div>

            <div className="flex flex-col space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-slate-400">
                Slug
              </label>
              <input
                type="text"
                className="p-3 border border-slate-200 rounded-md bg-slate-50 focus:bg-white focus:border-primary-300 focus:ring-4 focus:ring-primary-50 transition-all outline-none"
                placeholder="url-amigable-del-producto"
                onPaste={onSlugPaste}
                onInput={(e) => {
                  e.currentTarget.value = e.currentTarget.value
                    .toLowerCase()
                    .replace(/\s+/g, "-");
                }}
                {...register("slug")}
              />
              <p className="text-[10px] text-slate-400 italic mt-1 ml-1 px-1">
                Tip: Puedes pegar el título aquí y se formateará
                automáticamente.
              </p>
              {errors.slug && (
                <span className="text-red-500 text-xs">
                  {errors.slug.message}
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-col space-y-2">
            <label className="text-xs font-bold uppercase tracking-widest text-slate-400">
              Descripción
            </label>
            <Controller
              name="description"
              control={control}
              render={({ field }) => (
                <RichTextEditor
                  value={field.value}
                  onChange={field.onChange}
                  placeholder="Describe las maravillas de tu producto con estilo..."
                />
              )}
            />
            {errors.description && (
              <span className="text-red-500 text-xs">
                {errors.description.message}
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="flex flex-col space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-slate-400">
                Precio
              </label>
              <div className="relative">
                <span className="absolute left-3 top-3.5 text-slate-400">
                  $
                </span>
                <input
                  type="text"
                  step="0.01"
                  className="w-full p-3 pl-7 border border-slate-200 rounded-md bg-slate-50 focus:bg-white focus:border-primary-300 focus:ring-4 focus:ring-primary-50 transition-all outline-none font-bold text-slate-700"
                  {...register("price")}
                  onInput={(e) => {
                    e.currentTarget.value = e.currentTarget.value.replace(
                      /[^0-9.]/g,
                      "",
                    );
                  }}
                />
              </div>
              {errors.price && (
                <span className="text-red-500 text-xs">
                  {errors.price.message}
                </span>
              )}
              {exchangeQuote && currentPrice > 0 && (
                <span className="text-xs font-bold text-emerald-700">
                  {bolivarFormat(
                    usdToBolivares(currentPrice, exchangeQuote.rate),
                  )}
                </span>
              )}
            </div>

            <div className="flex flex-col space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-slate-400">
                Stock
              </label>
              <input
                type="text"
                className="p-3 border border-slate-200 rounded-md bg-slate-50 focus:bg-white focus:border-primary-300 focus:ring-4 focus:ring-primary-50 transition-all outline-none"
                {...register("inStock")}
                onInput={(e) => {
                  e.currentTarget.value = e.currentTarget.value.replace(
                    /[^0-9]/g,
                    "",
                  );
                }}
              />
              {errors.inStock && (
                <span className="text-red-500 text-xs">
                  {errors.inStock.message}
                </span>
              )}
            </div>

            <div className="flex flex-col space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-slate-400">
                Categoría
              </label>
              <select
                className="p-3 border border-slate-200 rounded-md bg-slate-50 focus:bg-white focus:border-primary-300 focus:ring-4 focus:ring-primary-50 transition-all outline-none appearance-none"
                {...register("categoryId")}
              >
                <option value="">Seleccione una...</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
              {errors.categoryId && (
                <span className="text-red-500 text-xs">
                  {errors.categoryId.message}
                </span>
              )}
              <QuickAddCategory onCreated={setPendingCategoryId} />
            </div>
          </div>

          {/* Brand selector */}
          <div className="flex flex-col space-y-2">
            <label className="text-xs font-bold uppercase tracking-widest text-slate-400">
              Marca{" "}
              <span className="text-slate-300 font-normal normal-case">
                (opcional)
              </span>
            </label>
            <select
              className="p-3 border border-slate-200 rounded-md bg-slate-50 focus:bg-white focus:border-primary-300 focus:ring-4 focus:ring-primary-50 transition-all outline-none appearance-none"
              {...register("brandId")}
            >
              <option value="">Sin marca</option>
              {brands.map((brand) => (
                <option key={brand.id} value={brand.id}>
                  {brand.name}
                </option>
              ))}
            </select>
            <QuickAddBrand onCreated={setPendingBrandId} />
          </div>

          <div className="flex flex-col space-y-2">
            <label className="text-xs font-bold uppercase tracking-widest text-slate-400">
              Etiquetas (Tags)
            </label>
            <input
              type="text"
              placeholder="verano, nuevo, oferta..."
              className="p-3 border border-slate-200 rounded-md bg-slate-50 focus:bg-white focus:border-primary-300 focus:ring-4 focus:ring-primary-50 transition-all outline-none"
              onPaste={onTagsPaste}
              {...register("tags")}
            />
            <p className="text-[10px] text-slate-400 italic mt-1 ml-1 px-1">
              Tip: Puedes pegar el título aquí y se formateará automáticamente
              por comas y espacios.
            </p>
            {errors.tags && (
              <span className="text-red-500 text-xs">
                {errors.tags.message}
              </span>
            )}
          </div>

          <div className="flex flex-col space-y-2">
            <label className="text-xs font-bold uppercase tracking-widest text-slate-400">
              Costo
            </label>
            <div className="relative">
              <span className="absolute left-3 top-3.5 text-slate-400">$</span>
              <input
                type="text"
                step="0.01"
                className="w-full p-3 pl-7 border border-slate-200 rounded-md bg-slate-50 focus:bg-white focus:border-primary-300 focus:ring-4 focus:ring-primary-50 transition-all outline-none font-bold text-slate-700"
                {...register("costPrice")}
                onInput={(e) => {
                  e.currentTarget.value = e.currentTarget.value.replace(
                    /[^0-9.]/g,
                    "",
                  );
                }}
              />
            </div>
            {errors.costPrice && (
              <span className="text-red-500 text-xs">
                {errors.costPrice.message}
              </span>
            )}
          </div>
        </div>

        {/* Galería de Imágenes */}
        <div className="bg-white p-8 rounded-md shadow-premium border border-slate-100 space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-xl font-bold text-slate-900">
              Galería de Imágenes
            </h2>
            <p className="text-sm text-slate-500">
              Sube fotos increíbles de tu producto
            </p>
          </div>

          <div className="space-y-3">
            <div
              role="button"
              tabIndex={0}
              onClick={onDropzoneClick}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onDropzoneClick();
                }
              }}
              onDragEnter={onDragEnter}
              onDragOver={onDragOver}
              onDragLeave={onDragLeave}
              onDrop={onDrop}
              aria-label="Agregar imágenes del producto"
              className={[
                "group relative rounded-md border-2 border-dashed p-6 sm:p-7 transition-colors duration-200 outline-none",
                "bg-slate-50/60 hover:bg-slate-50",
                "focus-visible:ring-4 focus-visible:ring-primary-100 focus-visible:border-primary-300",
                isDragging
                  ? "border-primary-400 bg-primary-50/60"
                  : "border-slate-200",
              ].join(" ")}
            >
              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <div
                  className={[
                    "h-12 w-12 rounded-md flex items-center justify-center",
                    "border bg-white shadow-sm",
                    isDragging
                      ? "border-primary-200 text-primary-700"
                      : "border-slate-200 text-slate-600",
                    "transition-colors duration-200",
                  ].join(" ")}
                >
                  {isDragging ? (
                    <IoCloudUploadOutline size={22} />
                  ) : (
                    <IoImageOutline size={22} />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-extrabold text-slate-900">
                    {isDragging
                      ? "Suelta las imágenes aquí!"
                      : "Arrastra y suelta imágenes aquí"}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    o{" "}
                    <span className="font-bold text-primary-700 group-hover:underline">
                      haz click para seleccionar
                    </span>{" "}
                    <span className="text-slate-400">
                      (PNG, JPG, JPEG, AVIF, WEBP, JFIF)
                    </span>
                  </p>
                </div>

                <div className="sm:pl-2">
                  <span
                    className={[
                      "inline-flex items-center justify-center rounded-md px-4 py-2.5",
                      "text-xs font-black uppercase tracking-widest",
                      "border transition-colors duration-200",
                      isDragging
                        ? "bg-primary-600 text-white border-primary-600"
                        : "bg-white text-slate-900 border-slate-200 group-hover:border-primary-200",
                    ].join(" ")}
                  >
                    Elegir archivos
                  </span>
                </div>
              </div>

              {isDragging && (
                <div className="pointer-events-none absolute inset-2 rounded-md border border-primary-200 bg-primary-600/5 motion-safe:animate-pulse" />
              )}
            </div>

            <input
              ref={fileInputRef}
              type="file"
              onChange={handleFileChange}
              multiple
              className="sr-only"
              accept="image/png, image/jpeg, image/avif, image/webp, image/jpg, image/jfif"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {/* Existing Images */}
            {product.ProductImage?.map((image) => (
              <div
                key={image.id}
                className="group relative aspect-square rounded-md overflow-hidden bg-slate-100 border border-slate-200"
              >
                <ProductImage
                  alt={product.title ?? ""}
                  src={image.url}
                  width={300}
                  height={300}
                  className="w-full h-full object-cover transition-transform group-hover:scale-105"
                />
                <button
                  type="button"
                  onClick={() => deleteProductImage(image.id, image.url)}
                  className="absolute top-2 right-2 p-1.5 bg-red-600/90 text-white rounded-md opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-700 shadow-lg"
                >
                  <IoTrashOutline size={18} />
                </button>
              </div>
            ))}

            {/* New Image Previews */}
            {imagePreviews.map((preview, index) => (
              <div
                key={index}
                className="group relative aspect-square rounded-md overflow-hidden bg-primary-50 border-2 border-dashed border-primary-200 animate-pulse"
              >
                <Image
                  src={preview}
                  alt={`Previsualización ${index + 1}`}
                  fill
                  className="object-cover"
                  unoptimized
                />
                <div className="absolute inset-0 bg-primary-600/10 flex items-center justify-center">
                  <span className="bg-white/90 px-2 py-1 rounded text-[10px] font-bold text-primary-700 uppercase">
                    Nuevo
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => removeFile(index)}
                  className="absolute top-2 right-2 p-1.5 bg-red-600/90 text-white rounded-md opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-700 shadow-lg"
                >
                  <IoTrashOutline size={18} />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Descuentos */}
        <div className="bg-white p-8 rounded-md shadow-premium border border-slate-100 space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-xl font-bold text-slate-900">Descuentos</h2>
            <p className="text-sm text-slate-500">
              Define la promoción y su vigencia
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex flex-col space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-slate-400">
                % Descuento
              </label>
              <div className="relative">
                <input
                  type="number"
                  className="w-full p-3 border border-slate-200 rounded-md bg-slate-50 focus:bg-white focus:border-primary-300 focus:ring-4 focus:ring-primary-50 transition-all outline-none pr-8 font-bold text-red-600"
                  {...register("discount")}
                  onKeyDown={(e) => {
                    if (["e", "E", "+", "-", "."].includes(e.key))
                      e.preventDefault();
                  }}
                  onInput={(e) => {
                    e.currentTarget.value = e.currentTarget.value.replace(
                      /[^0-9]/g,
                      "",
                    );
                  }}
                />
                <span className="absolute right-3 top-3.5 text-slate-400 font-bold">
                  %
                </span>
              </div>
              {errors.discount && (
                <span className="text-red-500 text-xs">
                  {errors.discount.message}
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-col bg-slate-50 border border-slate-100 rounded-md p-5 gap-5 shadow-sm">
            <div className="flex flex-col md:flex-row justify-between md:items-center border-b border-slate-200 pb-4 gap-3">
              <span className="text-sm text-slate-500 font-bold uppercase tracking-wider flex items-center">
                <IoPricetagOutline className="mr-2 text-primary-500 w-5 h-5" />
                Calculadora de Precio
              </span>

              {currentDiscount > 0 ? (
                <span className="text-base font-bold text-slate-700 flex items-center bg-white px-4 py-2 rounded-md shadow-sm border border-slate-100 animate-fade-in">
                  Precio Final:{" "}
                  <span className="text-red-600 text-2xl ml-2 font-black">
                    ${calculatedFinalPrice}
                  </span>
                  {exchangeQuote && (
                    <span className="text-xs text-emerald-700 ml-3 font-bold bg-emerald-50 px-2 py-1 rounded-md uppercase tracking-wider">
                      {" "}
                      {bolivarFormat(
                        usdToBolivares(finalPriceNumber, exchangeQuote.rate),
                      )}
                    </span>
                  )}
                  <span className="text-xs text-green-600 ml-3 font-bold bg-green-50 px-2 py-1 rounded-md uppercase tracking-wider">
                    Ahorro: ${discountAmount}
                  </span>
                </span>
              ) : (
                <span className="text-sm text-slate-400 font-medium italic">
                  Sin descuento aplicado
                </span>
              )}
            </div>

            <div className="flex flex-col space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-slate-400">
                Fin del Descuento
              </label>
              <div className="flex gap-2 w-full md:w-1/2">
                <div className="w-1/4">
                  <label className="block text-[10px] text-slate-400 font-bold mb-1 ml-1 uppercase tracking-wider">
                    Día
                  </label>
                  <input
                    type="number"
                    placeholder="DD"
                    className="w-full p-3 border border-slate-200 rounded-md bg-white focus:ring-4 focus:ring-primary-50 transition-all outline-none text-center font-medium shadow-sm"
                    {...register("discountEndDay")}
                    onKeyDown={(e) => {
                      if (["e", "E", "+", "-", "."].includes(e.key))
                        e.preventDefault();
                    }}
                    onInput={(e) => {
                      e.currentTarget.value = e.currentTarget.value.replace(
                        /[^0-9]/g,
                        "",
                      );
                    }}
                  />
                </div>
                <div className="w-2/4">
                  <label className="block text-[10px] text-slate-400 font-bold mb-1 ml-1 uppercase tracking-wider">
                    Mes
                  </label>
                  <select
                    className="w-full p-3 border border-slate-200 rounded-md bg-white focus:ring-4 focus:ring-primary-50 transition-all outline-none font-medium shadow-sm"
                    {...register("discountEndMonth")}
                  >
                    <option value="">Mes...</option>
                    <option value="1">Enero</option>
                    <option value="2">Febrero</option>
                    <option value="3">Marzo</option>
                    <option value="4">Abril</option>
                    <option value="5">Mayo</option>
                    <option value="6">Junio</option>
                    <option value="7">Julio</option>
                    <option value="8">Agosto</option>
                    <option value="9">Septiembre</option>
                    <option value="10">Octubre</option>
                    <option value="11">Noviembre</option>
                    <option value="12">Diciembre</option>
                  </select>
                </div>
                <div className="w-1/4">
                  <label className="block text-[10px] text-slate-400 font-bold mb-1 ml-1 uppercase tracking-wider">
                    Hora
                  </label>
                  <input
                    type="time"
                    className="w-full p-3 border border-slate-200 rounded-md bg-white focus:ring-4 focus:ring-primary-50 transition-all outline-none font-medium shadow-sm"
                    {...register("discountEndTime")}
                  />
                </div>
              </div>
              {errors.discountEndDay && (
                <span className="text-red-500 text-xs">
                  {errors.discountEndDay.message}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Columna Lateral - Atributos y Guardado */}
      <div className="space-y-6">
        <div className="bg-white p-8 rounded-md shadow-premium border border-slate-100 sticky top-24">
          <div className="flex justify-between items-center mb-6 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Atributos</h2>
              <p className="text-sm text-slate-500">Variantes dinámicas</p>
            </div>
            <button
              type="button"
              onClick={() => append({ name: "", values: "" })}
              className="p-2 text-primary-600 hover:bg-primary-50 rounded-full transition-all"
              title="Agregar Atributo"
            >
              <IoAddCircleOutline size={28} />
            </button>
          </div>

          <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
            {fields.map((field, index) => (
              <div
                key={field.id}
                className="p-4 rounded-md border border-slate-100 bg-slate-50 space-y-3 animate-slide-up"
              >
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">
                    Atributo {index + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => remove(index)}
                    className="text-slate-300 hover:text-red-500 transition-colors"
                  >
                    <IoTrashOutline size={18} />
                  </button>
                </div>
                <input
                  placeholder="Nombre: Color, Talle..."
                  className="w-full p-2 text-sm border border-slate-200 rounded-md focus:ring-2 focus:ring-primary-50 outline-none"
                  {...register(`attributes.${index}.name` as const)}
                />
                {errors.attributes?.[index]?.name && (
                  <span className="text-red-500 text-xs">
                    {errors.attributes[index]?.name?.message}
                  </span>
                )}
                <input
                  placeholder="Valores: Rojo, Azul..."
                  className="w-full p-2 text-sm border border-slate-200 rounded-md focus:ring-2 focus:ring-primary-50 outline-none"
                  {...register(`attributes.${index}.values` as const)}
                />
                {errors.attributes?.[index]?.values && (
                  <span className="text-red-500 text-xs">
                    {errors.attributes[index]?.values?.message}
                  </span>
                )}
              </div>
            ))}
            {fields.length === 0 && (
              <div className="text-center py-10">
                <p className="text-sm text-slate-400 italic">
                  No hay atributos definidos.
                </p>
              </div>
            )}
          </div>

          <div className="mt-8 space-y-3">
            <button
              type="submit"
              className="btn-primary w-full py-4 shadow-primary-200 hover:shadow-primary-300 transition-all font-black text-base uppercase tracking-wider"
            >
              Guardar Cambios
            </button>

            {product.id && (
              <div className="pt-4 space-y-3 border-t border-slate-100">
                {!isActive ? (
                  <button
                    type="button"
                    onClick={() => setIsDeleteModalOpen(true)}
                    className="w-full py-4 px-6 rounded-md border-2 border-sky-100 text-sky-600 font-bold hover:bg-sky-50 hover:border-sky-200 transition-all text-sm uppercase tracking-widest flex items-center justify-center gap-2"
                  >
                    <IoEyeOutline size={18} />
                    Restaurar Producto
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setIsDeleteModalOpen(true)}
                    className={`w-full py-4 px-6 rounded-md border-2 transition-all text-sm uppercase tracking-widest flex items-center justify-center gap-2 font-bold ${
                      hasOrders
                        ? "border-amber-100 text-amber-600 hover:bg-amber-50 hover:border-amber-200"
                        : "border-red-100 text-red-500 hover:bg-red-50 hover:border-red-200"
                    }`}
                  >
                    {hasOrders ? (
                      <IoArchiveOutline size={18} />
                    ) : (
                      <IoTrashOutline size={18} />
                    )}
                    {hasOrders ? "Archivar Producto" : "Eliminar Producto"}
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <ConfirmationModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={modalConfig.action}
        title={modalConfig.title}
        message={modalConfig.message}
        confirmText={modalConfig.confirmText}
        cancelText="No, cancelar"
        variant={modalConfig.variant}
        icon={modalConfig.icon}
      />
    </form>
  );
};
