import Link from "next/link";
import clsx from "clsx";
import {
  IoAlbumsOutline,
  IoPricetagOutline,
  IoTicketOutline,
} from "react-icons/io5";

type SectionKey = "products" | "discounts" | "coupons";

interface Props {
  currentSection: SectionKey;
  searchParams: Record<string, string | undefined>;
}

const sections: {
  key: SectionKey;
  label: string;
  description: string;
  icon: typeof IoAlbumsOutline;
}[] = [
  {
    key: "products",
    label: "Gestión de productos",
    description: "Inventario, filtros y catálogo",
    icon: IoAlbumsOutline,
  },
  {
    key: "discounts",
    label: "Aplicar descuentos",
    description: "Crear y eliminar descuentos",
    icon: IoPricetagOutline,
  },
  {
    key: "coupons",
    label: "Cupones checkout",
    description: "Códigos manuales por alcance",
    icon: IoTicketOutline,
  },
];

export const AdminProductsSubnav = ({
  currentSection,
  searchParams,
}: Props) => {
  const createHref = (section: SectionKey) => {
    const params = new URLSearchParams();

    Object.entries(searchParams).forEach(([key, value]) => {
      if (!value) return;
      if (key === "section") return;
      if (section !== "products" && key === "page") return;
      params.set(key, value);
    });

    if (section !== "products") {
      params.set("section", section);
    }

    const query = params.toString();
    return query ? `/admin/products?${query}` : "/admin/products";
  };

  return (
    <div className="mb-8 grid gap-3 lg:grid-cols-3">
      {sections.map((section) => {
        const isActive = currentSection === section.key;
        const Icon = section.icon;

        return (
          <Link
            key={section.key}
            href={createHref(section.key)}
            className={clsx(
              "group relative overflow-hidden rounded-md border p-3 transition-all duration-200",
              isActive
                ? "border-slate-900 bg-slate-900 text-white shadow-xl shadow-slate-900/10"
                : "border-slate-200 bg-white text-slate-700 shadow-premium hover:border-primary-200 hover:bg-primary-50/40",
            )}
          >
            <div
              className={clsx(
                "absolute right-0 top-0 h-24 w-24 rounded-full blur-2xl transition-opacity",
                isActive
                  ? "bg-white/10 opacity-100"
                  : "bg-primary-100 opacity-60",
              )}
            />
            <div className="relative flex items-start gap-4">
              <div
                className={clsx(
                  "rounded-md p-3",
                  isActive
                    ? "bg-white/10 text-white"
                    : "bg-slate-100 text-slate-700 group-hover:bg-primary-100 group-hover:text-primary-700",
                )}
              >
                <Icon className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <h3 className="text-lg font-black">{section.label}</h3>
                <p
                  className={clsx(
                    "text-sm leading-6",
                    isActive ? "text-slate-200" : "text-slate-500",
                  )}
                >
                  {section.description}
                </p>
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  );
};
