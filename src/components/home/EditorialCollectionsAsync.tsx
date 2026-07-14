import Link from "next/link";
import Image from "next/image";
import { getCategories } from "@/actions";

/**
 * Editorial split collections (Nomen Nescio inspired: "Workwear / Everyday").
 * Uses the REAL categories with the most products. Large image blocks.
 */
export const EditorialCollectionsAsync = async () => {
  const categories = await getCategories();

  const featured = categories
    .filter((category) => category.isActive && category._count.Product > 0)
    .sort((a, b) => b._count.Product - a._count.Product)
    .slice(0, 2);

  if (featured.length === 0) return null;

  return (
    <section className="-mx-4 mb-16 sm:-mx-10">
      <div className="grid grid-cols-1 md:grid-cols-2">
        {featured.map((category) => (
          <Link
            key={category.id}
            href={`/category/${category.id}`}
            className="group relative flex aspect-[4/5] items-end overflow-hidden bg-neutral-100 md:aspect-[3/4]"
          >
            {category.imageUrl ? (
              <Image
                src={category.imageUrl}
                alt={category.name}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover object-center transition-transform duration-[900ms] ease-[var(--ease-out-emil)] group-hover:scale-105"
              />
            ) : (
              <div className="absolute inset-0 bg-gradient-to-br from-neutral-200 to-neutral-400 transition-transform duration-[900ms] group-hover:scale-105" />
            )}

            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent transition-opacity duration-700 group-hover:from-black/70" />

            <div className="relative z-10 w-full p-8 sm:p-10">
              <p className="mb-2 text-[10px] font-medium uppercase tracking-[0.3em] text-white/70">
                {category._count.Product} piezas
              </p>
              <h3 className="text-2xl font-light tracking-tight text-white sm:text-4xl">
                {category.name}
              </h3>
              <span className="mt-4 inline-block border-b border-white/50 pb-0.5 text-xs font-medium uppercase tracking-[0.2em] text-white transition-colors group-hover:border-white">
                Descubrir
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
};
