import Link from "next/link";

// ─── Types ───────────────────────────────────────────────────────────────────

export interface BreadcrumbItem {
  /** Texto visible del ítem en desktop */
  label: string;
  /** URL de navegación. Si es undefined, el ítem es el activo (sin link) */
  href?: string;
  /**
   * Texto alternativo para mobile. Si está definido, se usa en lugar de `label`
   * en la variante mobile del breadcrumb.
   * @example "Ver más productos marca Samsung"
   */
  mobileLabel?: string;
}

interface BreadcrumbProps {
  items: BreadcrumbItem[];
  /** Clase CSS adicional para el wrapper externo */
  className?: string;
  /** Emite JSON-LD BreadcrumbList para SEO. Default: true */
  jsonLd?: boolean;
}

// ─── JSON-LD ─────────────────────────────────────────────────────────────────

function buildJsonLd(items: BreadcrumbItem[]): string {
  const listElements = items.map((item, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: item.label,
    ...(item.href ? { item: item.href } : {}),
  }));

  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: listElements,
  });
}

// ─── Separator ───────────────────────────────────────────────────────────────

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

// ─── Desktop breadcrumb (hidden on mobile) ────────────────────────────────────

function DesktopBreadcrumb({ items }: { items: BreadcrumbItem[] }) {
  return (
    <ol
      className="hidden sm:flex items-center flex-wrap gap-0 mt-10"
      aria-label="Breadcrumb de navegación"
    >
      {items.map((item, index) => {
        const isLast = index === items.length - 1;

        return (
          <li key={`${item.label}-${index}`} className="flex items-center">
            {index > 0 && <Separator />}

            {isLast || !item.href ? (
              // Ítem activo (último) — sin link
              <span
                className="text-[11px] font-semibold text-blue-600 truncate max-w-[200px]"
                aria-current={isLast ? "page" : undefined}
                title={item.label}
              >
                {item.label}
              </span>
            ) : (
              // Ítem navegable — con link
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
  );
}

// ─── Mobile breadcrumb ────────────────────────────────────────────────────────

interface MobileBreadcrumbProps {
  items: BreadcrumbItem[];
}

function MobileBreadcrumb({ items }: MobileBreadcrumbProps) {
  // En mobile mostramos solo Home > penúltimo ítem
  // Si solo hay 1 ítem (home), no mostramos nada en mobile
  if (items.length <= 1) return null;

  const homeItem = items[0];
  const parentItem = items.length >= 2 ? items[items.length - 2] : null;

  // Si el penúltimo es Home mismo (solo 2 ítems), solo mostramos Home
  const showParent = parentItem && parentItem.href !== homeItem?.href;

  return (
    <ol className="flex sm:hidden items-center mt-5" aria-label="Navegación">
      {homeItem && (
        <li className="flex items-center">
          <Link
            href={homeItem.href ?? "/"}
            className="text-[11px] font-medium text-blue-600 hover:text-blue-700 transition-colors duration-150"
          >
            {homeItem.label}
          </Link>
        </li>
      )}

      {showParent && parentItem && parentItem.href && (
        <>
          <li aria-hidden="true">
            <Separator />
          </li>
          <li className="flex items-center">
            <Link
              href={parentItem.href}
              className="text-[11px] font-medium text-blue-600 hover:text-blue-700 transition-colors duration-150 truncate max-w-[200px]"
              title={parentItem.label}
            >
              {parentItem.mobileLabel ?? parentItem.label}
            </Link>
          </li>
        </>
      )}
    </ol>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

/**
 * Breadcrumb de navegación jerárquica.
 *
 * - Server Component puro (sin "use client")
 * - Prop-driven: cada page.tsx arma sus propios items
 * - Variante desktop: cadena completa
 * - Variante mobile: solo Home > ítem anterior
 * - JSON-LD BreadcrumbList para SEO (configurable)
 * - No renderiza nada si solo hay 1 ítem
 *
 * @example
 * ```tsx
 * <Breadcrumb items={[
 *   { label: "Home", href: "/" },
 *   { label: "Samsung", href: "/brand/123" },
 *   { label: "Celulares", href: "/category/456" },
 *   { label: "Samsung Galaxy A55" }, // sin href = activo
 * ]} />
 * ```
 */
export function Breadcrumb({
  items,
  className = "",
  jsonLd = true,
}: BreadcrumbProps) {
  // No renderizar si solo hay 1 ítem (solo Home) o ninguno
  if (items.length <= 1) return null;

  return (
    <nav aria-label="breadcrumb" className={`mb-3 ${className}`}>
      {/* Desktop */}
      <DesktopBreadcrumb items={items} />

      {/* Mobile */}
      <MobileBreadcrumb items={items} />

      {/* JSON-LD para SEO */}
      {jsonLd && (
        // eslint-disable-next-line react/no-danger
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: buildJsonLd(items) }}
        />
      )}
    </nav>
  );
}
