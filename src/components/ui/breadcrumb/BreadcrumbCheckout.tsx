"use client";

import { useUIStore } from "@/store";
import type { BreadcrumbItem } from "./Breadcrumb";

// ─── Types ────────────────────────────────────────────────────────────────────

interface BreadcrumbCartItemProps {
  /** Texto visible del ítem */
  label: string;
}

// ─── Separator ────────────────────────────────────────────────────────────────

function Separator() {
  return (
    <span
      aria-hidden="true"
      className="mx-1.5 text-slate-300 select-none text-[10px] font-light inline-flex items-center"
    >
      &gt;
    </span>
  );
}

// ─── Component ────────────────────────────────────────────────────────────────

/**
 * Ítem especial de breadcrumb que abre el CartDrawer al hacer clic.
 * Se usa en /checkout para el ítem "Mi carrito".
 *
 * Client Component por necesidad de useUIStore.
 */
export function BreadcrumbCartItem({ label }: BreadcrumbCartItemProps) {
  const openCartDrawer = useUIStore((state) => state.openCartDrawer);

  return (
    <li className="flex items-center">
      <Separator />
      <button
        type="button"
        onClick={openCartDrawer}
        className="text-[11px] font-medium text-blue-600 hover:text-blue-700 transition-colors duration-150 cursor-pointer"
        aria-label="Abrir carrito"
      >
        {label}
      </button>
    </li>
  );
}

// ─── Checkout Breadcrumb ──────────────────────────────────────────────────────

/**
 * Breadcrumb completo para la página de checkout.
 * Combina ítems estáticos con el ítem especial del carrito.
 *
 * Desktop: Home > Mi carrito (abre drawer) > Checkout
 * Mobile: Home > Mi carrito (abre drawer)
 */
export function CheckoutBreadcrumb() {
  const openCartDrawer = useUIStore((state) => state.openCartDrawer);

  return (
    <nav aria-label="breadcrumb" className="mb-3">
      {/* Desktop */}
      <ol
        className="hidden sm:flex items-center flex-wrap gap-0 mt-10"
        aria-label="Breadcrumb de navegación"
      >
        <li className="flex items-center">
          <a
            href="/"
            className="text-[11px] font-medium text-blue-600 hover:text-blue-700 transition-colors duration-150"
          >
            Home
          </a>
        </li>

        <li className="flex items-center">
          <Separator />
          <button
            type="button"
            onClick={openCartDrawer}
            className="text-[11px] font-medium text-blue-600 hover:text-blue-700 transition-colors duration-150 cursor-pointer"
          >
            Mi carrito
          </button>
        </li>

        <li className="flex items-center">
          <Separator />
          <span
            className="text-[11px] font-semibold text-blue-600"
            aria-current="page"
          >
            Checkout
          </span>
        </li>
      </ol>

      {/* Mobile: Home > Mi carrito */}
      <ol className="flex sm:hidden items-center mt-5" aria-label="Navegación">
        <li className="flex items-center">
          <a
            href="/"
            className="text-[11px] font-medium text-blue-600 hover:text-blue-700 transition-colors duration-150"
          >
            Home
          </a>
        </li>
        <li className="flex items-center">
          <Separator />
          <button
            type="button"
            onClick={openCartDrawer}
            className="text-[11px] font-medium text-blue-600 hover:text-blue-700 transition-colors duration-150 cursor-pointer"
          >
            Mi carrito
          </button>
        </li>
      </ol>
    </nav>
  );
}
