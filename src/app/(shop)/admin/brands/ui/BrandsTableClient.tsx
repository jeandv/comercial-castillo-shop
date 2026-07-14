"use client";

import { useState, useTransition, useEffect } from "react";
import Image from "next/image";
import {
  IoAddOutline,
  IoPencilOutline,
  IoMenuOutline,
  IoSaveOutline,
  IoRefreshOutline,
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

import { BrandFormModal } from "./BrandFormModal";
import { DeleteBrandButton } from "./DeleteBrandButton";
import { updateBrandsOrder } from "@/actions";
import { useUIStore } from "@/store";

interface Brand {
  id: string;
  name: string;
  logoUrl: string;
  isActive: boolean;
  createdAt: Date | string;
  order: number;
  _count: { products: number };
}

interface Props {
  brands: Brand[];
}

export const BrandsTableClient = ({ brands: initialBrands }: Props) => {
  const [brands, setBrands] = useState<Brand[]>(initialBrands);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBrand, setEditingBrand] = useState<Brand | null>(null);
  const [isPending, startTransition] = useTransition();
  const setAdminProcessing = useUIStore((state) => state.setAdminProcessing);

  // Sync state if props change (though revalidatePath should handle this)
  useEffect(() => {
    setBrands(initialBrands);
  }, [initialBrands]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8, // Avoid accidental drags when clicking edit/delete
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const openCreate = () => {
    setEditingBrand(null);
    setIsModalOpen(true);
  };
  const openEdit = (brand: Brand) => {
    setEditingBrand(brand);
    setIsModalOpen(true);
  };
  const closeModal = () => {
    setIsModalOpen(false);
    setEditingBrand(null);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = brands.findIndex((b) => b.id === active.id);
      const newIndex = brands.findIndex((b) => b.id === over.id);

      const newOrderedBrands = arrayMove(brands, oldIndex, newIndex);
      setBrands(newOrderedBrands);

      // Save to server
      startTransition(async () => {
        setAdminProcessing("loading");
        const orderData = newOrderedBrands.map((brand, index) => ({
          id: brand.id,
          order: index,
        }));

        const result = await updateBrandsOrder(orderData);
        if (result.ok) {
          setAdminProcessing("success");
        } else {
          setAdminProcessing("error");
          alert(result.message);
          // Revert if failed
          setBrands(initialBrands);
        }
      });
    }
  };

  return (
    <>
      {/* Header actions */}
      <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900">
            Gestión de Marcas
          </h1>
          <p className="text-sm text-slate-500 mt-1 flex items-center gap-2">
            Administrá las marcas de tu catálogo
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
            Nueva Marca
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-md shadow-premium border border-slate-100 overflow-hidden">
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
                    className="px-6 py-4 text-left text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em]"
                  >
                    Logo
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-4 text-left text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em]"
                  >
                    Marca
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-4 text-center text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em]"
                  >
                    Productos
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-4 text-center text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em]"
                  >
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-100">
                {brands.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-20 text-center">
                      <div className="flex flex-col items-center gap-4">
                        <div className="w-16 h-16 bg-slate-100 rounded-md flex items-center justify-center">
                          <IoAddOutline size={28} className="text-slate-300" />
                        </div>
                        <div>
                          <p className="text-slate-400 font-medium">
                            No hay marcas todavía
                          </p>
                          <p className="text-slate-300 text-sm mt-1">
                            Creá tu primera marca con el botón de arriba
                          </p>
                        </div>
                      </div>
                    </td>
                  </tr>
                ) : (
                  <SortableContext
                    items={brands.map((b) => b.id)}
                    strategy={verticalListSortingStrategy}
                  >
                    {brands.map((brand) => (
                      <SortableRow
                        key={brand.id}
                        brand={brand}
                        openEdit={openEdit}
                      />
                    ))}
                  </SortableContext>
                )}
              </tbody>
            </table>
          </div>
        </DndContext>
      </div>

      {/* Modal */}
      <BrandFormModal
        isOpen={isModalOpen}
        onClose={closeModal}
        brand={editingBrand}
      />
    </>
  );
};

const SortableRow = ({
  brand,
  openEdit,
}: {
  brand: Brand;
  openEdit: (b: Brand) => void;
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: brand.id });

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
      className={`group transition-colors duration-200 ${isDragging ? "bg-primary-50/50 shadow-inner" : "hover:bg-slate-50/50"}`}
    >
      {/* Drag handle */}
      <td className="px-6 py-5 whitespace-nowrap">
        <button
          {...attributes}
          {...listeners}
          className="cursor-grab active:cursor-grabbing p-1 text-slate-300 hover:text-slate-500 transition-colors"
        >
          <IoMenuOutline size={20} />
        </button>
      </td>

      {/* Logo */}
      <td className="px-6 py-5 whitespace-nowrap">
        <div className="h-14 w-24 flex items-center">
          <Image
            src={brand.logoUrl}
            alt={`Logo ${brand.name}`}
            width={96}
            height={56}
            className="object-contain max-h-14 w-auto rounded-md"
          />
        </div>
      </td>

      {/* Name */}
      <td className="px-6 py-5 whitespace-nowrap">
        <span className="text-sm font-bold text-slate-900">{brand.name}</span>
      </td>

      {/* Product count */}
      <td className="px-6 py-5 whitespace-nowrap text-center">
        <span className="inline-flex items-center px-3 py-1 rounded-md text-sm font-bold bg-slate-100 text-slate-700 border border-slate-200">
          {brand._count.products}
        </span>
      </td>

      {/* Actions */}
      <td className="px-6 py-5 whitespace-nowrap text-center">
        <div className="flex items-center justify-center gap-2">
          <button
            onClick={() => openEdit(brand)}
            title="Editar marca"
            className="p-2 rounded-md text-slate-400 hover:text-primary-600 hover:bg-primary-50 transition-all duration-200"
          >
            <IoPencilOutline size={18} />
          </button>
          <DeleteBrandButton
            brandId={brand.id}
            brandName={brand.name}
            productCount={brand._count.products}
          />
        </div>
      </td>
    </tr>
  );
};
