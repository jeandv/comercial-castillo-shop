"use client";

import Link from "next/link";

// ─── Types ────────────────────────────────────────────────────────────────────

interface ProductBreadcrumbProps {
  productTitle: string;
  brandId?: string | null;
  brandName?: string | null;
  categoryId?: string | null;
  categoryName?: string | null;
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

// ─── Desktop ──────────────────────────────────────────────────────────────────

function DesktopProductBreadcrumb({
  productTitle,
  brandId,
  brandName,
  categoryId,
  categoryName,
}: ProductBreadcrumbProps) {
  function handleCopy() {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href).catch(() => {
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

      {/* Marcas → /brand */}
      <li className="flex items-center">
        <Sep />
        <Link
          href="/brand"
          className="text-[11px] font-medium text-blue-600 hover:text-blue-700 transition-colors duration-150"
        >
          Marcas
        </Link>
      </li>

      {/* Marca específica (opcional) */}
      {brandId && brandName && (
        <li className="flex items-center">
          <Sep />
          <Link
            href={`/brand/${brandId}`}
            className="text-[11px] font-medium text-blue-600 hover:text-blue-700 transition-colors duration-150 truncate max-w-[120px]"
            title={brandName}
          >
            {brandName}
          </Link>
        </li>
      )}

      {/* Categoría (opcional) */}
      {categoryId && categoryName && (
        <li className="flex items-center">
          <Sep />
          <Link
            href={`/category/${categoryId}`}
            className="text-[11px] font-medium text-blue-600 hover:text-blue-700 transition-colors duration-150 truncate max-w-[120px]"
            title={categoryName}
          >
            {categoryName}
          </Link>
        </li>
      )}

      {/* Nombre del producto — copia la URL */}
      <li className="flex items-center">
        <Sep />
        <button
          type="button"
          onClick={handleCopy}
          title="Copiar enlace del producto"
          className="text-[11px] font-semibold text-blue-600 hover:text-blue-700 transition-colors duration-150 cursor-pointer truncate max-w-[180px] group flex items-center gap-1"
          aria-label={`Copiar enlace del producto: ${productTitle}`}
          aria-current="page"
        >
          <span className="truncate">{productTitle}</span>
          {/* Icono copy sutil — aparece en hover */}
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="w-2.5 h-2.5 opacity-0 group-hover:opacity-50 transition-opacity shrink-0"
            aria-hidden="true"
          >
            <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
          </svg>
        </button>
      </li>
    </ol>
  );
}

// ─── Mobile: Home > Ver más productos {Marca} ─────────────────────────────────

function MobileProductBreadcrumb({
  brandId,
  brandName,
}: ProductBreadcrumbProps) {
  if (!brandId || !brandName) {
    return (
      <ol className="flex sm:hidden items-center mt-5" aria-label="Navegación">
        <li className="flex items-center">
          <Link
            href="/"
            className="text-[11px] font-medium text-blue-600 hover:text-blue-700 transition-colors duration-150"
          >
            Home
          </Link>
        </li>
      </ol>
    );
  }

  return (
    <ol className="flex sm:hidden items-center mt-5" aria-label="Navegación">
      <li className="flex items-center">
        <Link
          href="/"
          className="text-[11px] font-medium text-blue-600 hover:text-blue-700 transition-colors duration-150"
        >
          Home
        </Link>
      </li>
      <li className="flex items-center">
        <Sep />
        <Link
          href={`/brand/${brandId}`}
          className="text-[11px] font-medium text-blue-600 hover:text-blue-700 transition-colors duration-150 truncate max-w-[200px]"
          title={`Ver más productos ${brandName}`}
        >
          Ver más productos {brandName}
        </Link>
      </li>
    </ol>
  );
}

// ─── Main export ──────────────────────────────────────────────────────────────

/**
 * Breadcrumb completo para la página de detalle de producto.
 *
 * Desktop: Home > Marcas > {Marca?} > {Categoría?} > {Producto (copia URL)}
 * Mobile:  Home > Ver más productos {Marca}  (o solo Home si no tiene marca)
 *
 * Client Component por: navigator.clipboard y JSON-LD no aplica aquí
 * (el RSC Breadcrumb del layout ya lo emite si se configura).
 */
export function BreadcrumbProductPage({
  productTitle,
  brandId,
  brandName,
  categoryId,
  categoryName,
}: ProductBreadcrumbProps) {
  return (
    <nav aria-label="breadcrumb" className="mb-3">
      <DesktopProductBreadcrumb
        productTitle={productTitle}
        brandId={brandId}
        brandName={brandName}
        categoryId={categoryId}
        categoryName={categoryName}
      />
      <MobileProductBreadcrumb
        productTitle={productTitle}
        brandId={brandId}
        brandName={brandName}
        categoryId={categoryId}
        categoryName={categoryName}
      />
    </nav>
  );
}
