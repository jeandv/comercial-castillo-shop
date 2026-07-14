import { Suspense } from "react";
import { Metadata } from "next";
import { getBrandById, getProductFilterOptions } from "@/actions";
import {
  Title,
  SortSelector,
  ProductListAsync,
  ProductGridSkeleton,
  Breadcrumb,
  ProductFilters,
} from "@/components";
import { notFound } from "next/navigation";

interface Props {
  params: Promise<{ id: string }>;
  searchParams: Promise<{
    page?: string;
    sort?: string;
    categoryIds?: string;
    minPrice?: string;
    maxPrice?: string;
    discountOnly?: string;
  }>;
}

const parseIdList = (value?: string) =>
  value
    ?.split(",")
    .map((item) => item.trim())
    .filter(Boolean) ?? [];

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const brand = await getBrandById(id);

  if (!brand) return {};

  return {
    title: `Productos de ${brand.name}`,
    description: `Explorá toda la línea de productos ${brand.name} disponibles en nuestra tienda.`,
    openGraph: {
      title: `Catálogo ${brand.name}`,
      description: `Los mejores productos de ${brand.name} al mejor precio.`,
      images: [{ url: brand.logoUrl }],
    },
  };
}

export default async function BrandPage({ params, searchParams }: Props) {
  const { id } = await params;
  const { page, sort, categoryIds, minPrice, maxPrice, discountOnly } =
    await searchParams;

  const brand = await getBrandById(id);

  if (!brand) notFound();

  const filterOptions = await getProductFilterOptions({
    brandId: id,
    categoryIds: parseIdList(categoryIds),
    minPrice: minPrice ? parseFloat(minPrice) : undefined,
    maxPrice: maxPrice ? parseFloat(maxPrice) : undefined,
    discountOnly: discountOnly === "1",
  });

  return (
    <>
      <Breadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: "Marcas", href: "/brand" },
          { label: brand.name },
        ]}
      />
      <div className="flex items-center gap-4 my-8">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={brand.logoUrl}
          alt={`Logo de ${brand.name}`}
          className="h-14 lg:h-18 object-contain"
        />
      </div>

      <Title
        title={`Productos de ${brand.name}`}
        subtitle={`Explorá toda la línea ${brand.name}`}
        className="mb-2"
      />

      <div className="flex justify-end mb-4">
        <SortSelector />
      </div>

      <div className="lg:flex lg:items-start lg:gap-6">
        <ProductFilters
          brands={[]}
          categories={filterOptions.categories}
          discountCount={filterOptions.discountCount}
          lockedBrandLabel={brand.name}
        />

        <div className="min-w-0 flex-1">
          <Suspense fallback={<ProductGridSkeleton />}>
            <ProductListAsync
              page={page}
              sort={sort}
              brandId={id}
              categoryIds={categoryIds}
              minPrice={minPrice}
              maxPrice={maxPrice}
              discountOnly={discountOnly}
            />
          </Suspense>
        </div>
      </div>
    </>
  );
}
