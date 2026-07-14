"use client";

import Image from "next/image";
import Link from "next/link";
import { Brand } from "@/interfaces";

interface Props {
  brands: Brand[];
  variant?: "grid" | "row";
}

export const BrandsGrid = ({ brands, variant = "grid" }: Props) => {
  if (brands.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-slate-400 font-medium italic">
          No hay marcas disponibles aún.
        </p>
      </div>
    );
  }

  if (variant === "row") {
    // Duplicate brands for infinite marquee effect
    const marqueeBrands = [...brands, ...brands, ...brands];

    return (
      <div className="relative w-full overflow-hidden py-4">
        {/* Gradients for smooth fade in/out on edges */}
        <div className="absolute inset-y-0 left-0 w-20 bg-gradient-to-r from-[#f8fafc] to-transparent z-10 pointer-events-none" />
        <div className="absolute inset-y-0 right-0 w-20 bg-gradient-to-l from-[#f8fafc] to-transparent z-10 pointer-events-none" />

        <div
          className="animate-marquee pause-on-hover flex gap-6 px-4"
          style={
            {
              "--marquee-duration": `${brands.length * 5}s`,
            } as React.CSSProperties
          }
        >
          {marqueeBrands.map((brand, i) => (
            <BrandCard
              key={`${brand.id}-${i}`}
              brand={brand}
              variant="row"
              index={i}
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
      {brands.map((brand, i) => (
        <BrandCard key={brand.id} brand={brand} variant="grid" index={i} />
      ))}
    </div>
  );
};

function BrandCard({
  brand,
  variant,
  index,
}: {
  brand: Brand;
  variant: "grid" | "row";
  index: number;
}) {
  const isRow = variant === "row";

  return (
    <Link
      href={`/brand/${brand.id}`}
      className={[
        "group relative flex flex-col items-center justify-center p-8",
        "bg-white rounded-md border border-slate-100",
        "shadow-sm hover:border-primary-200",
        "transition-all duration-300 ease-out",
        "animate-fade-in",
        "aspect-[16/9]",
        isRow ? "w-[200px] flex-shrink-0" : "w-full",
      ].join(" ")}
      style={{ animationDelay: `${index * 60}ms` }}
    >
      {/* Subtle glow on hover */}
      <span className="absolute inset-0 rounded-md bg-primary-50/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

      <div className="relative w-full h-full flex items-center justify-center">
        <Image
          src={brand.logoUrl}
          alt={`Logo de ${brand.name}`}
          width={160}
          height={80}
          className="object-contain max-h-full max-w-full group-hover:scale-105 transition-transform duration-500"
        />
      </div>
    </Link>
  );
}
