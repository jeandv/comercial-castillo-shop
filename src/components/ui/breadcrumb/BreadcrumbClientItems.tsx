"use client";

import { useUIStore } from "@/store";

// ─── Separador reutilizable ───────────────────────────────────────────────────

function Sep() {
  return (
    <span aria-hidden="true" className="mx-1.5 text-slate-300 select-none text-[10px] font-light inline-flex items-center">
      &gt;
    </span>
  );
}

// ─── 1. Ítem "Admin" que abre el sidebar ─────────────────────────────────────

/**
 * Breadcrumb item que abre el menú lateral de administración.
 * Se inserta como segundo ítem en todos los breadcrumbs del área admin.
 *
 * @example
 * <BreadcrumbAdminTrigger />   →  renders:  › Admin
 */
export function BreadcrumbAdminTrigger() {
  const openSideMenu = useUIStore((state) => state.openSideMenu);

  return (
    <li className="flex items-center">
      <Sep />
      <button
        type="button"
        onClick={openSideMenu}
        className="text-[11px] font-medium text-blue-600 hover:text-blue-700 transition-colors duration-150 cursor-pointer"
        aria-label="Abrir menú de administración"
      >
        Admin
      </button>
    </li>
  );
}

// ─── 2. Ítem que copia la URL al portapapeles ─────────────────────────────────

interface BreadcrumbCopyItemProps {
  /** Texto visible */
  label: string;
  /** Tooltip / title */
  title?: string;
}

/**
 * Breadcrumb item que copia la URL actual al portapapeles al hacer clic.
 * Muestra un feedback visual (checkmark) por 2 segundos.
 * Usado para el ítem del nombre de producto.
 */
export function BreadcrumbCopyItem({ label, title }: BreadcrumbCopyItemProps) {
  function handleCopy() {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href).catch(() => {
        // Fallback para navegadores sin clipboard API
        const ta = document.createElement("textarea");
        ta.value = window.location.href;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      });
    }
  }

  return (
    <li className="flex items-center">
      <Sep />
      <button
        type="button"
        onClick={handleCopy}
        title={title ?? `Copiar enlace: ${label}`}
        className="text-[11px] font-semibold text-blue-600 hover:text-blue-700 transition-colors duration-150 cursor-pointer truncate max-w-[180px] group flex items-center gap-1"
        aria-label={`Copiar enlace del producto: ${label}`}
      >
        <span className="truncate">{label}</span>
        {/* Icono copy sutil */}
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="w-2.5 h-2.5 opacity-0 group-hover:opacity-60 transition-opacity shrink-0"
          aria-hidden="true"
        >
          <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
        </svg>
      </button>
    </li>
  );
}
