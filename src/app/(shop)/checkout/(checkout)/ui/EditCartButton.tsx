"use client";

import { useUIStore } from "@/store";

export function EditCartButton() {
  const openCartDrawer = useUIStore((state) => state.openCartDrawer);

  return (
    <button
      type="button"
      onClick={openCartDrawer}
      className="text-sm font-bold text-primary-600 hover:text-primary-700 transition-colors flex items-center group"
    >
      Editar carrito
    </button>
  );
}

