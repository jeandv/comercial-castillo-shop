'use client';

import Image from 'next/image';
import { useEffect, useState, useTransition } from 'react';
import {
  IoAddOutline,
  IoEyeOffOutline,
  IoEyeOutline,
  IoImageOutline,
  IoMenuOutline,
  IoPencilOutline,
  IoRefreshOutline,
  IoTrashOutline,
} from 'react-icons/io5';
import {
  DndContext,
  DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  deleteHomeBanner,
  toggleHomeBannerStatus,
  updateHomeBannersOrder,
} from '@/actions';
import { useUIStore } from '@/store';
import { HomeBannerFormModal, HomeBannerFormValue } from './HomeBannerFormModal';

interface HomeBanner {
  id: string;
  imageUrl: string;
  mobileImageUrl?: string | null;
  linkUrl: string;
  altText: string;
  order: number;
  isActive: boolean;
  createdAt: Date | string;
}

interface Props {
  banners: HomeBanner[];
}

export const HomeBannersManager = ({ banners: initialBanners }: Props) => {
  const [banners, setBanners] = useState(initialBanners);
  const [editingBanner, setEditingBanner] = useState<HomeBannerFormValue | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const setAdminProcessing = useUIStore((state) => state.setAdminProcessing);

  useEffect(() => {
    setBanners(initialBanners);
  }, [initialBanners]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const openCreate = () => {
    setEditingBanner(null);
    setIsModalOpen(true);
  };

  const openEdit = (banner: HomeBanner) => {
    setEditingBanner(banner);
    setIsModalOpen(true);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = banners.findIndex((banner) => banner.id === active.id);
    const newIndex = banners.findIndex((banner) => banner.id === over.id);
    const nextBanners = arrayMove(banners, oldIndex, newIndex);

    setBanners(nextBanners);
    startTransition(async () => {
      setAdminProcessing('loading');
      const result = await updateHomeBannersOrder(
        nextBanners.map((banner, index) => ({ id: banner.id, order: index })),
      );

      if (!result.ok) {
        setAdminProcessing('error');
        setBanners(initialBanners);
        alert(result.message);
        return;
      }

      setAdminProcessing('success');
    });
  };

  const handleToggle = (id: string, isActive: boolean) => {
    const previousBanners = banners;
    setBanners((current) =>
      current.map((banner) =>
        banner.id === id ? { ...banner, isActive } : banner,
      ),
    );

    startTransition(async () => {
      setAdminProcessing('loading');
      const result = await toggleHomeBannerStatus(id, isActive);

      if (!result.ok) {
        setAdminProcessing('error');
        setBanners(previousBanners);
        alert(result.message);
        return;
      }

      setAdminProcessing('success');
    });
  };

  const handleDelete = (banner: HomeBanner) => {
    const confirmed = window.confirm(
      `Eliminar este banner?\n\nDestino: ${banner.linkUrl}`,
    );
    if (!confirmed) return;

    const previousBanners = banners;
    setBanners((current) => current.filter((item) => item.id !== banner.id));

    startTransition(async () => {
      setAdminProcessing('loading');
      const result = await deleteHomeBanner(banner.id);

      if (!result.ok) {
        setAdminProcessing('error');
        setBanners(previousBanners);
        alert(result.message);
        return;
      }

      setAdminProcessing('success');
    });
  };

  return (
    <>
      <div className="mb-6 rounded-md border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-lg font-black text-slate-900">
              Carrusel principal
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Recomendado 1920x600. En mobile el banner será más alto y se recortará desde el centro.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            {isPending && (
              <div className="flex items-center gap-2 text-sm font-medium text-slate-400 animate-pulse">
                <IoRefreshOutline className="animate-spin" />
                Guardando cambios...
              </div>
            )}
            <button
              type="button"
              onClick={openCreate}
              className="btn-primary flex items-center justify-center"
            >
              <IoAddOutline className="mr-2 h-5 w-5" />
              Nuevo banner
            </button>
          </div>
        </div>
      </div>

      {banners.length === 0 ? (
        <div className="rounded-md border border-dashed border-slate-300 bg-slate-50 px-6 py-16 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-md bg-white text-slate-300 shadow-sm">
            <IoImageOutline size={30} />
          </div>
          <h3 className="mt-5 text-base font-bold text-slate-800">
            No hay banners todavía
          </h3>
          <p className="mt-1 text-sm text-slate-400">
            Cuando agregues banners activos, aparecerán como primera sección del home.
          </p>
          <button
            type="button"
            onClick={openCreate}
            className="btn-primary mt-6 inline-flex items-center"
          >
            <IoAddOutline className="mr-2 h-5 w-5" />
            Crear primer banner
          </button>
        </div>
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={banners.map((banner) => banner.id)}
            strategy={verticalListSortingStrategy}
          >
            <div className="space-y-4">
              {banners.map((banner, index) => (
                <SortableBanner
                  key={banner.id}
                  banner={banner}
                  position={index + 1}
                  onEdit={openEdit}
                  onDelete={handleDelete}
                  onToggle={handleToggle}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      )}

      <HomeBannerFormModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingBanner(null);
        }}
        banner={editingBanner}
      />
    </>
  );
};

const SortableBanner = ({
  banner,
  position,
  onEdit,
  onDelete,
  onToggle,
}: {
  banner: HomeBanner;
  position: number;
  onEdit: (banner: HomeBanner) => void;
  onDelete: (banner: HomeBanner) => void;
  onToggle: (id: string, isActive: boolean) => void;
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: banner.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 40 : 'auto',
    position: 'relative' as const,
  };

  return (
    <article
      ref={setNodeRef}
      style={style}
      className={[
        'overflow-hidden rounded-md border bg-white shadow-sm transition-colors',
        isDragging ? 'border-primary-200 bg-primary-50/50' : 'border-slate-200',
      ].join(' ')}
    >
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(280px,520px)_1fr]">
        <div className="relative h-48 bg-slate-100 lg:h-full min-h-[220px]">
          <Image
            src={banner.imageUrl}
            alt={banner.altText}
            fill
            className="object-cover"
            sizes="(max-width: 1024px) 100vw, 520px"
          />
          <div className="absolute left-3 top-3 rounded-md bg-slate-950/70 px-2.5 py-1 text-xs font-bold text-white backdrop-blur">
            #{position}
          </div>
        </div>

        <div className="flex flex-col gap-5 p-5">
          <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={[
                    'inline-flex items-center rounded-md px-2.5 py-1 text-xs font-bold',
                    banner.isActive
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                      : 'bg-slate-100 text-slate-500 border border-slate-200',
                  ].join(' ')}
                >
                  {banner.isActive ? 'Activo en home' : 'Oculto'}
                </span>
                <span className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-bold text-slate-500">
                  <IoMenuOutline size={14} />
                  Arrastra para ordenar
                </span>
              </div>

              <p className="mt-3 text-sm font-bold text-slate-900 line-clamp-2">
                {banner.altText}
              </p>
              <p className="mt-1 break-all text-xs font-medium text-primary-600">
                {banner.linkUrl}
              </p>
            </div>

            <button
              {...attributes}
              {...listeners}
              type="button"
              className="hidden md:flex h-10 w-10 shrink-0 cursor-grab items-center justify-center rounded-md border border-slate-200 bg-white text-slate-400 hover:text-slate-700 active:cursor-grabbing"
              title="Ordenar banner"
            >
              <IoMenuOutline size={20} />
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => onToggle(banner.id, !banner.isActive)}
              className="inline-flex items-center gap-2 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm font-bold text-slate-600 transition-colors hover:bg-slate-50"
            >
              {banner.isActive ? (
                <>
                  <IoEyeOffOutline size={17} />
                  Ocultar
                </>
              ) : (
                <>
                  <IoEyeOutline size={17} />
                  Activar
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => onEdit(banner)}
              className="inline-flex items-center gap-2 rounded-md border border-primary-100 bg-primary-50 px-3 py-2 text-sm font-bold text-primary-700 transition-colors hover:bg-primary-100"
            >
              <IoPencilOutline size={17} />
              Editar
            </button>

            <button
              type="button"
              onClick={() => onDelete(banner)}
              className="ml-auto inline-flex items-center gap-2 rounded-md border border-red-100 bg-red-50 px-3 py-2 text-sm font-bold text-red-600 transition-colors hover:bg-red-100"
            >
              <IoTrashOutline size={17} />
              Eliminar
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};
