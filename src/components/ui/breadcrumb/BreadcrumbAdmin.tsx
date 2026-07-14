"use client";

import Link from "next/link";
import { useUIStore } from "@/store";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface AdminBreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbAdminProps {
  /** Ítems DESPUÉS de "Home > Admin >". Ej: [{label:"Gestión de productos", href:"/admin/products"}, {label:"Editar producto"}] */
  items: AdminBreadcrumbItem[];
  /** Opcional: Ocultar el ítem "Admin" que abre el sidebar */
  hideAdmin?: boolean;
}

// ─── Separator ────────────────────────────────────────────────────────────────

function Sep() {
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
 * Breadcrumb para todas las páginas del área admin.
 * Renderiza automáticamente: Home > Admin (abre sidebar) > ...items
 *
 * Client Component por: useUIStore (openSideMenu).
 *
 * @example
 * // En admin/products/page.tsx
 * <BreadcrumbAdmin items={[{ label: "Gestión de productos" }]} />
 * // Resultado: Home > Admin > Gestión de productos
 *
 * @example
 * // En admin/product/[slug]/page.tsx (editar)
 * <BreadcrumbAdmin items={[
 *   { label: "Gestión de productos", href: "/admin/products" },
 *   { label: "Editar producto" },
 * ]} />
 * // Resultado: Home > Admin > Gestión de productos > Editar producto
 */
export function BreadcrumbAdmin({
  items,
  hideAdmin = false,
}: BreadcrumbAdminProps) {
  const openSideMenu = useUIStore((state) => state.openSideMenu);

  const allItems: AdminBreadcrumbItem[] = [
    { label: "Home", href: "/" },
    ...items,
  ];

  return (
    <nav aria-label="breadcrumb" className="mb-3">
      {/* Desktop */}
      <ol
        className="hidden sm:flex items-center flex-wrap gap-0 mt-10"
        aria-label="Breadcrumb de navegación"
      >
        {/* Home */}
        <li className="flex items-center">
          <Link
            href="/"
            className="text-[11px] font-medium text-blue-600 hover:text-blue-700 transition-colors duration-150"
          >
            Home
          </Link>
        </li>

        {/* Admin (abre sidebar) */}
        {!hideAdmin && (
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
        )}

        {/* Ítems adicionales */}
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <li key={`${item.label}-${index}`} className="flex items-center">
              <Sep />
              {isLast || !item.href ? (
                <span
                  className="text-[11px] font-semibold text-blue-600 truncate max-w-[220px]"
                  aria-current={isLast ? "page" : undefined}
                  title={item.label}
                >
                  {item.label}
                </span>
              ) : (
                <Link
                  href={item.href}
                  className="text-[11px] font-medium text-blue-600 hover:text-blue-700 transition-colors duration-150 truncate max-w-[160px]"
                  title={item.label}
                >
                  {item.label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>

      {/* Mobile: Home > Admin (abre sidebar) */}
      <ol className="flex sm:hidden items-center mt-5" aria-label="Navegación">
        <li className="flex items-center">
          <Link
            href="/"
            className="text-[11px] font-medium text-blue-600 hover:text-blue-700 transition-colors duration-150"
          >
            Home
          </Link>
        </li>
        {/* Mobile: Home > Admin (abre sidebar) */}
        {!hideAdmin ? (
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
        ) : (
          items.length > 0 &&
          items[0].href && (
            <li className="flex items-center">
              <Sep />
              <Link
                href={items[0].href}
                className="text-[11px] font-medium text-blue-600 hover:text-blue-700 transition-colors duration-150"
              >
                {items[0].label}
              </Link>
            </li>
          )
        )}
      </ol>
    </nav>
  );
}
