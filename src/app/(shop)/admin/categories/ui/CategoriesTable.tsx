"use client";

import { useState, useTransition, useEffect } from "react";
import Image from "next/image";
import {
  IoPencilOutline,
  IoTrashOutline,
  IoMenuOutline,
  IoRefreshOutline,
  IoAddOutline,
} from "react-icons/io5";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { deleteCategory, updateCategoriesOrder } from "@/actions";
import { CategoryForm } from "./CategoryForm";
import { useUIStore } from "@/store";
import clsx from "clsx";
import { Pagination } from "@/components";
import {
  type AdminCategoriesListData,
  useAdminCategoriesQuery,
  useInvalidateAdminCategories,
} from "@/hooks/useAdminCategoriesQuery";

interface CategoryWithCount {
  id: string;
  name: string;
  imageUrl?: string | null;
  order?: number;
  _count?: {
    Product: number;
  };
}

interface Props {
  initialData: AdminCategoriesListData;
  page: number;
}

const EMPTY_CATEGORIES: CategoryWithCount[] = [];

export const CategoriesTable = ({ initialData, page }: Props) => {
  const { data } = useAdminCategoriesQuery({ page, initialData });
  const initialCategories = data.ok
    ? (data.categories ?? EMPTY_CATEGORIES)
    : EMPTY_CATEGORIES;
  const totalPages = data.ok ? (data.totalPages ?? 1) : 1;
  const [categories, setCategories] = useState<CategoryWithCount[]>(initialCategories);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<CategoryWithCount | null>(null);
  const [deletingCategory, setDeletingCategory] = useState<CategoryWithCount | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isPending, startTransition] = useTransition();
  const invalidateCategories = useInvalidateAdminCategories();
  const setAdminProcessing = useUIStore((state) => state.setAdminProcessing);

  useEffect(() => {
    setCategories(initialCategories);
  }, [initialCategories]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8, // Evita drags accidentales al hacer clic
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const openCreate = () => {
    setEditingCategory(null);
    setIsModalOpen(true);
  };

  const openEdit = (category: CategoryWithCount) => {
    setEditingCategory(category);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingCategory(null);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = categories.findIndex((c) => c.id === active.id);
      const newIndex = categories.findIndex((c) => c.id === over.id);

      const newOrderedCategories = arrayMove(categories, oldIndex, newIndex);
      setCategories(newOrderedCategories);

      startTransition(async () => {
        setAdminProcessing("loading");
        const orderData = newOrderedCategories.map((cat, index) => ({
          id: cat.id,
          order: newOrderedCategories.length - index,
        }));

        const result = await updateCategoriesOrder(orderData);
        if (result.ok) {
          setAdminProcessing("success");
          invalidateCategories();
        } else {
          setAdminProcessing("error");
          alert(result.message);
          setCategories(initialCategories); // Revertir
        }
      });
    }
  };

  const onDelete = async () => {
    if (!deletingCategory) return;
    setIsLoading(true);

    const { ok, message } = await deleteCategory(deletingCategory.id);

    setIsLoading(false);
    if (!ok) {
      alert(message || "No se pudo eliminar la categoría");
    } else {
      invalidateCategories();
    }
    setDeletingCategory(null);
  };

  return (
    <>
      <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
        <div>
          <p className="text-sm text-slate-500 mt-1 flex items-center gap-2">
            Administrá las categorías de tu catálogo
            <span className="inline-flex items-center gap-1 text-[10px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">
              <IoMenuOutline size={12} /> Arrastrá para ordenar
            </span>
          </p>
        </div>
        <div className="flex gap-3">
          {isPending && (
            <div className="flex items-center gap-2 text-slate-400 text-sm font-medium animate-pulse">
              <IoRefreshOutline className="animate-spin" /> Guardando orden...
            </div>
          )}
          <button
            onClick={openCreate}
            className="btn-primary flex items-center shadow-premium hover:shadow-primary-200"
          >
            <IoAddOutline className="mr-2 w-5 h-5" />
            Nueva Categoría
          </button>
        </div>
      </div>

      <div className="bg-white rounded-md shadow-premium border border-slate-100 overflow-hidden mb-10">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100">
              <thead className="bg-slate-50/50">
                <tr>
                  <th scope="col" className="w-10 px-6 py-4"></th>
                  <th
                    scope="col"
                    className="px-6 py-4 text-left text-[10px] font-bold text-slate-400 uppercase tracking-widest"
                  >
                    Imagen
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-4 text-left text-[10px] font-bold text-slate-400 uppercase tracking-widest"
                  >
                    Nombre
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-4 text-center text-[10px] font-bold text-slate-400 uppercase tracking-widest"
                  >
                    Productos
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-4 text-right text-[10px] font-bold text-slate-400 uppercase tracking-widest"
                  >
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-100">
                {categories.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-6 py-10 text-center text-slate-400 italic"
                    >
                      No hay categorías registradas.
                    </td>
                  </tr>
                ) : (
                  <SortableContext
                    items={categories.map((c) => c.id)}
                    strategy={verticalListSortingStrategy}
                  >
                    {categories.map((category) => (
                      <SortableCategoryRow
                        key={category.id}
                        category={category}
                        onEdit={() => openEdit(category)}
                        onDelete={() => setDeletingCategory(category)}
                      />
                    ))}
                  </SortableContext>
                )}
              </tbody>
            </table>
          </div>
        </DndContext>
      </div>

      <div className="mt-8 flex justify-center">
        <Pagination totalPages={totalPages} />
      </div>

      {/* Modal de Crear/Editar */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            onClick={closeModal}
          />
          <div className="relative bg-white rounded-xl shadow-premium border border-slate-100 w-full max-w-xl p-8 animate-fade-in overflow-hidden">
            <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center">
              <span className="w-1.5 h-6 bg-primary-600 rounded-full mr-3" />
              {editingCategory ? "Editar Categoría" : "Nueva Categoría"}
            </h2>
            <CategoryForm
              category={editingCategory ?? undefined}
              onSuccess={closeModal}
            />
            <button
              onClick={closeModal}
              className="mt-4 w-full text-sm text-slate-400 hover:text-slate-600 transition-colors"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}

      {/* Modal de Confirmación de Borrado */}
      {deletingCategory && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            onClick={() => setDeletingCategory(null)}
          />
          <div className="relative bg-white rounded-md shadow-premium border border-slate-100 w-full max-w-md p-8 animate-fade-in text-center">
            <div className="mx-auto w-16 h-16 bg-red-50 text-red-600 rounded-full flex items-center justify-center mb-6">
              <IoTrashOutline size={32} />
            </div>
            <h2 className="text-xl font-bold text-slate-900 mb-2">
              ¿Estás seguro?
            </h2>
            <p className="text-slate-500 mb-6">
              Vas a eliminar la categoría{" "}
              <span className="font-bold text-slate-900 font-mono text-xs">
                &quot;{deletingCategory.name}&quot;
              </span>
              .
              {(deletingCategory._count?.Product ?? 0) > 0 && (
                <span className="block mt-2 p-3 bg-red-50 text-red-700 text-xs rounded-md border border-red-100 font-bold">
                  ⚠️ OJO: Esta categoría tiene{" "}
                  {deletingCategory._count?.Product} productos. Los productos
                  quedarán sin categoría vinculada.
                </span>
              )}
            </p>
            <div className="flex gap-4">
              <button
                onClick={() => setDeletingCategory(null)}
                className="flex-1 py-3 px-4 rounded-md border border-slate-200 text-slate-600 font-bold hover:bg-slate-50 transition-all"
              >
                Cancelar
              </button>
              <button
                onClick={onDelete}
                disabled={isLoading}
                className="flex-1 py-3 px-4 rounded-md bg-red-600 text-white font-bold hover:bg-red-700 shadow-lg shadow-red-200 transition-all disabled:opacity-50"
              >
                {isLoading ? "Borrando..." : "Sí, eliminar"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

const SortableCategoryRow = ({
  category,
  onEdit,
  onDelete,
}: {
  category: CategoryWithCount;
  onEdit: () => void;
  onDelete: () => void;
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: category.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : "auto",
    position: "relative" as const,
  };

  return (
    <tr
      ref={setNodeRef}
      style={style}
      className={clsx(
        "group transition-colors duration-200",
        isDragging ? "bg-primary-50/50 shadow-inner" : "hover:bg-slate-50/50"
      )}
    >
      <td className="px-6 py-5 whitespace-nowrap">
        <button
          {...attributes}
          {...listeners}
          className="cursor-grab active:cursor-grabbing p-1 text-slate-300 hover:text-slate-500 transition-colors"
        >
          <IoMenuOutline size={20} />
        </button>
      </td>
      <td className="px-6 py-5 whitespace-nowrap">
        {category.imageUrl ? (
          <div className="relative w-16 h-10 rounded border border-slate-200 overflow-hidden bg-slate-50">
            <Image
              src={category.imageUrl}
              alt={category.name}
              fill
              className="object-cover"
            />
          </div>
        ) : (
          <div className="w-16 h-10 rounded border border-dashed border-slate-300 bg-slate-50 flex items-center justify-center text-xs text-slate-400">
            Sin img
          </div>
        )}
      </td>
      <td className="px-6 py-5 whitespace-nowrap text-sm font-bold text-slate-900">
        {category.name}
      </td>
      <td className="px-6 py-5 whitespace-nowrap text-center">
        <span
          className={clsx(
            "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium",
            (category._count?.Product ?? 0) > 0
              ? "bg-primary-50 text-primary-700"
              : "bg-slate-100 text-slate-600"
          )}
        >
          {category._count?.Product ?? 0}
        </span>
      </td>
      <td className="px-6 py-5 whitespace-nowrap text-right text-sm font-medium">
        <div className="flex justify-end gap-2">
          <button
            onClick={onEdit}
            className="flex items-center gap-1.5 px-3 py-1.5 text-slate-500 hover:text-primary-600 hover:bg-primary-50 border border-transparent hover:border-primary-100 rounded-md transition-all text-xs font-bold"
            title="Editar categoría"
          >
            <IoPencilOutline size={16} />
            <span>Editar</span>
          </button>
          <button
            onClick={onDelete}
            className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-all"
            title="Borrar categoría"
          >
            <IoTrashOutline size={18} />
          </button>
        </div>
      </td>
    </tr>
  );
};
