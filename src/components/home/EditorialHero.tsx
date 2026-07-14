import Link from "next/link";
import { getPaginatedProductsWithImages } from "@/actions";
import { ProductImage } from "@/components";
import { IoArrowForwardOutline } from "react-icons/io5";

/**
 * Editorial monochrome hero (Nomen Nescio inspired).
 * Full-bleed within the shop container, using the newest REAL product
 * image as the backdrop. Falls back to a neutral gradient if none.
 */
export const EditorialHero = async () => {
  const { products } = await getPaginatedProductsWithImages({
    take: 1,
    sort: "newest",
  });

  const featured = products[0];
  const heroImage = featured?.images?.[0];

  return (
    <section className="relative -mx-4 mb-12 h-[78vh] min-h-[520px] overflow-hidden bg-neutral-950 sm:-mx-10">
      {/* Backdrop */}
      {heroImage ? (
        <ProductImage
          src={heroImage}
          alt={featured?.title ?? "Colección"}
          width={1600}
          height={1200}
          className="absolute inset-0 h-full w-full object-cover opacity-80"
        />
      ) : (
        <div className="absolute inset-0 bg-gradient-to-br from-neutral-800 via-neutral-900 to-black" />
      )}

      {/* Scrim for legibility */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-black/40" />

      {/* Content */}
      <div className="relative z-10 flex h-full flex-col justify-end px-6 pb-12 sm:px-12 sm:pb-16 lg:px-16">
        <p className="animate-fade-up text-[11px] font-medium uppercase tracking-[0.35em] text-white/70">
          Nueva colección
        </p>
        <h1 className="animate-fade-up mt-4 max-w-3xl text-4xl font-light leading-[1.05] tracking-tight text-white sm:text-6xl lg:text-7xl">
          Esenciales atemporales
          <br />
          para el uso diario
        </h1>
        <p className="animate-fade-up mt-5 max-w-md text-sm font-light leading-relaxed text-white/80 sm:text-base">
          Menos, pero mejor. Piezas pensadas para durar, no para seguir la
          tendencia.
        </p>

        <div className="animate-fade-up mt-8 flex flex-wrap items-center gap-4">
          <Link
            href="/#tienda"
            className="group inline-flex items-center gap-2 bg-white px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-neutral-900 transition-colors duration-300 hover:bg-neutral-200"
          >
            Explorar la colección
            <IoArrowForwardOutline className="transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
          {featured && (
            <Link
              href={`/product/${featured.slug}`}
              className="inline-flex items-center gap-2 border border-white/40 px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-white transition-colors duration-300 hover:border-white"
            >
              Ver lo nuevo
            </Link>
          )}
        </div>
      </div>
    </section>
  );
};
