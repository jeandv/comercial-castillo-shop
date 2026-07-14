import { Suspense } from "react";
import { Metadata } from "next";
import { getCategories } from "@/actions";
import { Title, Breadcrumb } from "@/components";
import Link from "next/link";
import type { CSSProperties } from "react";
import Image from "next/image";

export const metadata: Metadata = {
  title: "Categorías",
  description:
    "Explorá todas las categorías de productos disponibles en nuestra tienda.",
};

export default async function CategoriesPage() {
  return (
    <>
      <Breadcrumb
        items={[{ label: "Home", href: "/" }, { label: "Categorías" }]}
      />
      <Title
        title="Categorías"
        subtitle="Explorá todas las categorías disponibles"
        className="mb-6"
      />

      <Suspense fallback={<CategoriesGridSkeleton />}>
        <CategoriesGrid />
      </Suspense>
    </>
  );
}

async function CategoriesGrid() {
  const categories = await getCategories();

  if (!categories.length) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <p className="text-slate-400 font-medium">
          No hay categorías disponibles aún.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
      {categories.map((category, index) => (
        <Link
          key={category.id}
          href={`/category/${category.id}`}
          className="motion-card motion-list-item group relative flex aspect-[4/3] items-end overflow-hidden rounded-md border border-slate-200/50 bg-slate-100 p-4 shadow-sm hover:shadow-md"
          style={{ "--motion-delay": `${index * 40}ms` } as CSSProperties}
        >
          {/* Background Image with Scale Effect */}
          {category.imageUrl ? (
            <Image
              src={category.imageUrl}
              alt={category.name}
              fill
              className="object-cover object-center transition-transform duration-300 ease-[var(--ease-out-emil)] group-hover:scale-[1.03]"
              sizes="(max-width: 768px) 50vw, 25vw"
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-tr from-primary-100 to-slate-50 transition-transform duration-700 group-hover:scale-105" />
          )}

          {/* Dark Overlay that fades out on hover */}
          <div className="absolute inset-0 bg-black/20 transition-opacity duration-700 group-hover:opacity-0" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-80 group-hover:opacity-50 transition-opacity duration-700" />

          {/* Content */}
          <div className="relative z-10 w-full flex justify-between items-end">
            <h3 className="text-white font-bold text-sm md:text-base tracking-wide drop-shadow-sm transition-transform duration-700 group-hover:translate-x-1">
              {category.name}
            </h3>
            {/* Product Count Badge */}
            <span className="text-[10px] font-medium text-white/90 bg-black/30 backdrop-blur-sm px-2 py-0.5 rounded-full border border-white/10 group-hover:bg-primary-500 group-hover:border-primary-400 transition-colors duration-300">
              {category._count?.Product ?? 0}
            </span>
          </div>
        </Link>
      ))}
    </div>
  );
}

function CategoriesGridSkeleton() {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 animate-pulse">
      {Array.from({ length: 8 }).map((_, i) => (
        <div
          key={i}
          className="flex flex-col items-center gap-3 p-8 bg-white rounded-md border border-slate-100"
        >
          <div className="h-5 w-24 bg-slate-100 rounded-md" />
          <div className="h-4 w-16 bg-slate-100 rounded-full" />
        </div>
      ))}
    </div>
  );
}
