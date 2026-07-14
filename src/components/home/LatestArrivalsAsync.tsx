import Link from "next/link";
import { getPaginatedProductsWithImages } from "@/actions";
import { EditorialProductCard } from "./EditorialProductCard";
import { IoArrowForwardOutline } from "react-icons/io5";

/**
 * "Últimas llegadas" — minimalist editorial grid of the newest REAL products.
 */
export const LatestArrivalsAsync = async () => {
  const { products } = await getPaginatedProductsWithImages({
    take: 8,
    sort: "newest",
  });

  if (products.length === 0) return null;

  return (
    <section className="mb-16">
      <div className="mb-6 flex items-end justify-between border-b border-neutral-200 pb-4">
        <div>
          <p className="mb-1 text-[11px] font-medium uppercase tracking-[0.3em] text-neutral-400">
            Recién llegado
          </p>
          <h2 className="text-2xl font-light tracking-tight text-neutral-900 sm:text-3xl">
            Últimas llegadas
          </h2>
        </div>
        <Link
          href="/#tienda"
          className="group inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.2em] text-neutral-900 transition-colors hover:text-neutral-500"
        >
          Ver todo
          <IoArrowForwardOutline className="transition-transform duration-300 group-hover:translate-x-1" />
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 lg:grid-cols-4">
        {products.map((product, index) => (
          <EditorialProductCard
            key={product.id}
            product={product}
            index={index}
          />
        ))}
      </div>
    </section>
  );
};
