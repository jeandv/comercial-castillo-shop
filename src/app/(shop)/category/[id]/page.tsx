import { Suspense } from 'react';
import { Metadata } from 'next';
import { getCategoryById, getProductFilterOptions } from '@/actions';
import { Title, SortSelector, ProductListAsync, ProductGridSkeleton, Breadcrumb, ProductFilters } from '@/components';
import { notFound } from 'next/navigation';

interface Props {
  params: {
    id: string;
  },
  searchParams: {
    page?: string;
    sort?: string;
    brandIds?: string;
    minPrice?: string;
    maxPrice?: string;
    discountOnly?: string;
  }
}

const parseIdList = (value?: string) =>
  value
    ?.split(",")
    .map((item) => item.trim())
    .filter(Boolean) ?? [];

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const category = await getCategoryById(params.id);

  if (!category) return {};

  return {
    title: `Productos de ${category.name}`,
    description: `Explora nuestra selección de ${category.name.toLowerCase()} y más productos exclusivos.`,
    openGraph: {
      title: `Catálogo de ${category.name}`,
      description: `Busca los mejores ${category.name.toLowerCase()} en nuestra tienda.`,
    },
  };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { id } = params;
  const category = await getCategoryById(id);

  if (!category) {
    notFound();
  }

  const filterOptions = await getProductFilterOptions({
    categoryId: id,
    brandIds: parseIdList(searchParams.brandIds),
    minPrice: searchParams.minPrice ? parseFloat(searchParams.minPrice) : undefined,
    maxPrice: searchParams.maxPrice ? parseFloat(searchParams.maxPrice) : undefined,
    discountOnly: searchParams.discountOnly === "1",
  });

  return (
    <>
      <Breadcrumb items={[
        { label: "Home", href: "/" },
        { label: "Categorías", href: "/categories" },
        { label: category.name },
      ]} />
      <Title
        title={`Productos de ${category.name}`}
        subtitle={`Explora nuestra selección de ${category.name.toLowerCase()}`}
        className="mb-2"
      />

      <div className="flex justify-end mb-4">
        <SortSelector />
      </div>

      <div className="lg:flex lg:items-start lg:gap-6">
        <ProductFilters
          brands={filterOptions.brands}
          categories={[]}
          discountCount={filterOptions.discountCount}
          lockedCategoryLabel={category.name}
        />

        <div className="min-w-0 flex-1">
          <Suspense fallback={<ProductGridSkeleton />}>
            <ProductListAsync 
              page={searchParams.page} 
              categoryId={id}
              brandIds={searchParams.brandIds}
              sort={searchParams.sort}
              minPrice={searchParams.minPrice}
              maxPrice={searchParams.maxPrice}
              discountOnly={searchParams.discountOnly}
            />
          </Suspense>
        </div>
      </div>
    </>
  );
}
