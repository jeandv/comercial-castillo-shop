import { Suspense } from "react";
import { Metadata } from "next";
import { Title, BrandsGridAsync } from "@/components";

export const metadata: Metadata = {
  title: "Nuestras Marcas",
  description:
    "Explorá todas las marcas disponibles en nuestra tienda y encontrá los productos de tus marcas favoritas.",
};

export default function BrandsPage() {
  return (
    <>
      <Title
        title="Nuestras Marcas"
        subtitle="Explorá el universo de marcas disponibles en nuestra tienda"
        className="mb-8"
      />

      <Suspense fallback={<BrandsGridSkeleton />}>
        <BrandsGridAsync variant="grid" />
      </Suspense>
    </>
  );
}

function BrandsGridSkeleton() {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 animate-pulse">
      {Array.from({ length: 8 }).map((_, i) => (
        <div
          key={i}
          className="flex flex-col items-center gap-3 p-6 bg-white rounded-md border border-slate-100"
        >
          <div className="h-14 w-24 bg-slate-100 rounded-md" />
          <div className="h-3 w-16 bg-slate-100 rounded" />
        </div>
      ))}
    </div>
  );
}
