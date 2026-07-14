'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import {
  IoCloseOutline,
  IoCloudUploadOutline,
  IoImageOutline,
  IoInformationCircleOutline,
  IoLinkOutline,
} from 'react-icons/io5';
import { createUpdateHomeBanner } from '@/actions';
import { useUIStore } from '@/store';

export interface HomeBannerFormValue {
  id?: string;
  imageUrl?: string;
  mobileImageUrl?: string | null;
  linkUrl?: string;
  altText?: string;
  isActive?: boolean;
}

interface Props {
  banner?: HomeBannerFormValue | null;
  isOpen: boolean;
  onClose: () => void;
}

export const HomeBannerFormModal = ({ banner, isOpen, onClose }: Props) => {
  const setAdminProcessing = useUIStore((state) => state.setAdminProcessing);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dragDepthRef = useRef(0);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [mobileImageFile, setMobileImageFile] = useState<File | null>(null);
  const [mobileImagePreview, setMobileImagePreview] = useState<string | null>(null);
  const [linkUrl, setLinkUrl] = useState(banner?.linkUrl ?? '');
  const [altText, setAltText] = useState(banner?.altText ?? '');
  const [isActive, setIsActive] = useState(banner?.isActive ?? true);
  const [isDragging, setIsDragging] = useState(false);
  const [isMobileDragging, setIsMobileDragging] = useState(false);
  const [error, setError] = useState('');
  const mobileFileInputRef = useRef<HTMLInputElement>(null);
  const mobileDragDepthRef = useRef(0);

  const isEditing = Boolean(banner?.id);

  useEffect(() => {
    if (!isOpen) return;

    setLinkUrl(banner?.linkUrl ?? '');
    setAltText(banner?.altText ?? '');
    setIsActive(banner?.isActive ?? true);
    setImageFile(null);
    setImagePreview(null);
    setMobileImageFile(null);
    setMobileImagePreview(null);
    setError('');
  }, [banner, isOpen]);

  useEffect(() => {
    return () => {
      if (imagePreview) URL.revokeObjectURL(imagePreview);
      if (mobileImagePreview) URL.revokeObjectURL(mobileImagePreview);
    };
  }, [imagePreview, mobileImagePreview]);

  const handleFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setError('Selecciona un archivo de imagen válido');
      return;
    }

    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setError('');
  };

  const handleMobileFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setError('Selecciona un archivo de imagen válido');
      return;
    }

    if (mobileImagePreview) URL.revokeObjectURL(mobileImagePreview);
    setMobileImageFile(file);
    setMobileImagePreview(URL.createObjectURL(file));
    setError('');
  };

  const handleClose = () => {
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    if (mobileImagePreview) URL.revokeObjectURL(mobileImagePreview);
    setImageFile(null);
    setImagePreview(null);
    setMobileImageFile(null);
    setMobileImagePreview(null);
    setError('');
    dragDepthRef.current = 0;
    setIsDragging(false);
    mobileDragDepthRef.current = 0;
    setIsMobileDragging(false);
    onClose();
  };

  const onDragEnter = (event: React.DragEvent) => {
    event.preventDefault();
    dragDepthRef.current += 1;
    setIsDragging(true);
  };

  const onDragOver = (event: React.DragEvent) => event.preventDefault();

  const onDragLeave = (event: React.DragEvent) => {
    event.preventDefault();
    dragDepthRef.current -= 1;
    if (dragDepthRef.current <= 0) {
      dragDepthRef.current = 0;
      setIsDragging(false);
    }
  };

  const onDrop = (event: React.DragEvent) => {
    event.preventDefault();
    dragDepthRef.current = 0;
    setIsDragging(false);
    const file = event.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const onMobileDragEnter = (event: React.DragEvent) => {
    event.preventDefault();
    mobileDragDepthRef.current += 1;
    setIsMobileDragging(true);
  };

  const onMobileDragOver = (event: React.DragEvent) => event.preventDefault();

  const onMobileDragLeave = (event: React.DragEvent) => {
    event.preventDefault();
    mobileDragDepthRef.current -= 1;
    if (mobileDragDepthRef.current <= 0) {
      mobileDragDepthRef.current = 0;
      setIsMobileDragging(false);
    }
  };

  const onMobileDrop = (event: React.DragEvent) => {
    event.preventDefault();
    mobileDragDepthRef.current = 0;
    setIsMobileDragging(false);
    const file = event.dataTransfer.files[0];
    if (file) handleMobileFile(file);
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');

    if (!isEditing && !imageFile) {
      setError('La imagen es obligatoria para crear un banner');
      return;
    }

    if (!linkUrl.trim()) {
      setError('Indica la URL a donde debe redirigir el banner');
      return;
    }

    if (!altText.trim()) {
      setError('Agrega un texto alternativo para accesibilidad');
      return;
    }

    const formData = new FormData();
    if (banner?.id) formData.append('id', banner.id);
    formData.append('linkUrl', linkUrl.trim());
    formData.append('altText', altText.trim());
    if (isActive) formData.append('isActive', 'true');
    if (imageFile) formData.append('image', imageFile);
    if (mobileImageFile) formData.append('mobileImage', mobileImageFile);

    setAdminProcessing('loading');
    const result = await createUpdateHomeBanner(formData);

    if (!result.ok) {
      setAdminProcessing('error');
      setError(result.message ?? 'No se pudo guardar el banner');
      return;
    }

    setAdminProcessing('success');
    handleClose();
  };

  if (!isOpen) return null;

  const previewSrc = imagePreview ?? banner?.imageUrl;
  const mobilePreviewSrc = mobileImagePreview ?? banner?.mobileImageUrl ?? null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm animate-fade-in"
        onClick={handleClose}
      />

      <div className="relative w-full max-w-3xl max-h-[92vh] overflow-y-auto bg-white rounded-md shadow-2xl animate-slide-up">
        <div className="flex items-start justify-between gap-4 px-6 md:px-8 py-6 border-b border-slate-100">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-primary-600">
              Home principal
            </p>
            <h2 className="text-xl font-black text-slate-900 mt-1">
              {isEditing ? 'Editar banner' : 'Nuevo banner'}
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Usa una imagen horizontal. Manten el contenido importante centrado para que respire bien en mobile.
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="p-2 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
            title="Cerrar"
          >
            <IoCloseOutline size={22} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 md:p-8 space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-6">
            <div className="space-y-3">
              <label className="text-xs font-bold uppercase tracking-widest text-slate-400">
                Imagen del banner
              </label>

              {previewSrc && (
                <div className="overflow-hidden rounded-md border border-slate-200 bg-slate-100">
                  <div className="relative h-44 sm:h-56">
                    <Image
                      src={previewSrc}
                      alt="Preview del banner"
                      fill
                      className="object-cover"
                      sizes="(max-width: 1024px) 100vw, 720px"
                      unoptimized={Boolean(imagePreview)}
                    />
                  </div>
                </div>
              )}

              <div
                role="button"
                tabIndex={0}
                onClick={() => fileInputRef.current?.click()}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    fileInputRef.current?.click();
                  }
                }}
                onDragEnter={onDragEnter}
                onDragOver={onDragOver}
                onDragLeave={onDragLeave}
                onDrop={onDrop}
                className={[
                  'relative cursor-pointer rounded-md border-2 border-dashed p-5 outline-none transition-colors',
                  'focus-visible:ring-4 focus-visible:ring-primary-100 focus-visible:border-primary-300',
                  isDragging
                    ? 'border-primary-400 bg-primary-50/70'
                    : 'border-slate-200 bg-slate-50/70 hover:border-slate-300 hover:bg-slate-50',
                ].join(' ')}
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-500 shadow-sm">
                    {isDragging ? (
                      <IoCloudUploadOutline size={22} />
                    ) : (
                      <IoImageOutline size={22} />
                    )}
                  </span>
                  <div>
                    <p className="text-sm font-bold text-slate-800">
                      {isDragging
                        ? 'Suelta la imagen'
                        : imageFile
                          ? imageFile.name
                          : 'Arrastra una imagen o haz click'}
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      WEBP, JPG o PNG. Recomendado 1920x600 o 1920x640.
                    </p>
                  </div>
                </div>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) handleFile(file);
                  event.target.value = '';
                }}
              />

              <div className="pt-4 space-y-3">
                <label className="text-xs font-bold uppercase tracking-widest text-slate-400">
                  Imagen mobile (opcional)
                  <span className="ml-2 text-[11px] font-medium normal-case text-slate-400">
                    (si no se carga, se usa la de desktop)
                  </span>
                </label>

                {mobilePreviewSrc && (
                  <div className="overflow-hidden rounded-md border border-slate-200 bg-slate-100">
                    <div className="relative h-56">
                      <Image
                        src={mobilePreviewSrc}
                        alt="Preview del banner mobile"
                        fill
                        className="object-cover"
                        sizes="(max-width: 1024px) 100vw, 720px"
                        unoptimized={Boolean(mobileImagePreview)}
                      />
                    </div>
                  </div>
                )}

                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => mobileFileInputRef.current?.click()}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      mobileFileInputRef.current?.click();
                    }
                  }}
                  onDragEnter={onMobileDragEnter}
                  onDragOver={onMobileDragOver}
                  onDragLeave={onMobileDragLeave}
                  onDrop={onMobileDrop}
                  className={[
                    'relative cursor-pointer rounded-md border-2 border-dashed p-5 outline-none transition-colors',
                    'focus-visible:ring-4 focus-visible:ring-primary-100 focus-visible:border-primary-300',
                    isMobileDragging
                      ? 'border-primary-400 bg-primary-50/70'
                      : 'border-slate-200 bg-slate-50/70 hover:border-slate-300 hover:bg-slate-50',
                  ].join(' ')}
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-500 shadow-sm">
                      {isMobileDragging ? (
                        <IoCloudUploadOutline size={22} />
                      ) : (
                        <IoImageOutline size={22} />
                      )}
                    </span>
                    <div>
                      <p className="text-sm font-bold text-slate-800">
                        {isMobileDragging
                          ? 'Suelta la imagen'
                          : mobileImageFile
                            ? mobileImageFile.name
                            : 'Arrastra una imagen o haz click'}
                      </p>
                      <p className="text-xs text-slate-400 mt-0.5">
                        Recomendado 1080x1200 (o similar vertical).
                      </p>
                    </div>
                  </div>
                </div>

                <input
                  ref={mobileFileInputRef}
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (file) handleMobileFile(file);
                    event.target.value = '';
                  }}
                />
              </div>
            </div>

            <div className="space-y-5">
              <div className="rounded-md border border-primary-100 bg-primary-50/60 p-4">
                <div className="flex gap-3">
                  <IoInformationCircleOutline
                    size={20}
                    className="mt-0.5 shrink-0 text-primary-600"
                  />
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      Guia de recorte
                    </p>
                    <p className="text-xs leading-5 text-slate-600 mt-1">
                      En desktop se verá ancho; en mobile será más alto y la imagen se recortará desde el centro. Evita poner texto importante en los bordes.
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-slate-400">
                  URL de destino
                </label>
                <div className="relative">
                  <IoLinkOutline
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    value={linkUrl}
                    onChange={(event) => setLinkUrl(event.target.value)}
                    placeholder="/products o https://..."
                    className="admin-input pl-10"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-slate-400">
                  Texto alternativo
                </label>
                <textarea
                  value={altText}
                  onChange={(event) => setAltText(event.target.value)}
                  placeholder="Promoción de laptops con envío nacional"
                  rows={4}
                  className="admin-input resize-none"
                />
              </div>

              <label className="flex items-center justify-between gap-4 rounded-md border border-slate-200 bg-slate-50 px-4 py-3">
                <span>
                  <span className="block text-sm font-bold text-slate-800">
                    Banner activo
                  </span>
                  <span className="block text-xs text-slate-400">
                    Si está apagado no aparecerá en home.
                  </span>
                </span>
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(event) => setIsActive(event.target.checked)}
                  className="h-5 w-5 rounded border-slate-300 text-primary-600 focus:ring-primary-500"
                />
              </label>
            </div>
          </div>

          {error && (
            <p className="text-sm text-red-500 font-medium bg-red-50 border border-red-100 rounded-md px-4 py-3">
              {error}
            </p>
          )}

          <div className="flex flex-col-reverse sm:flex-row gap-3 pt-2">
            <button
              type="button"
              onClick={handleClose}
              className="btn-secondary flex-1"
            >
              Cancelar
            </button>
            <button type="submit" className="btn-primary flex-1">
              {isEditing ? 'Actualizar banner' : 'Crear banner'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
