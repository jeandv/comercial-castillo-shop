export const revalidate = 60; // 60 segundos

import { Suspense } from "react";
import Link from "next/link";
import { getProductFilterOptions } from "@/actions";
import { getSectionVisibility } from "@/actions/system-setting/get-section-visibility";
import {
  ProductFilters,
  Title,
  SortSelector,
  ProductListAsync,
  ProductGridSkeleton,
  BrandsGridAsync,
  RecentlyViewedProducts,
  HomeBannerCarouselAsync,
} from "@/components";
import { CategoryGridHomeAsync } from "@/components/category/CategoryGridHomeAsync";
import { IoArrowForwardOutline } from "react-icons/io5";
import { SYSTEM_SETTING_KEYS } from "@/lib/settings/system-settings";
import { HomeSupportLinks } from "./ui/HomeSupportLinks";

interface Props {
  searchParams: Promise<{
    page?: string;
    query?: string;
    sort?: string;
    categoryId?: string;
    brandId?: string;
    brandIds?: string;
    brandName?: string;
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

export default async function Home({ searchParams }: Props) {
  const {
    page,
    query,
    sort,
    categoryId,
    categoryIds,
    brandId,
    brandIds,
    brandName,
    minPrice,
    maxPrice,
    discountOnly,
  } = await searchParams;

  const selectedCategoryIds = Array.from(
    new Set([...parseIdList(categoryIds), ...parseIdList(categoryId)]),
  );
  const selectedBrandIds = Array.from(
    new Set([...parseIdList(brandIds), ...parseIdList(brandId)]),
  );
  const [filterOptions, bannersVisible, brandsVisible, categoriesVisible, recentlyViewedVisible, legalesVisible] =
    await Promise.all([
      query
        ? getProductFilterOptions({
            query,
            categoryIds: selectedCategoryIds,
            brandIds: selectedBrandIds,
            minPrice: minPrice ? parseFloat(minPrice) : undefined,
            maxPrice: maxPrice ? parseFloat(maxPrice) : undefined,
            discountOnly: discountOnly === "1",
          })
        : Promise.resolve(null),
      getSectionVisibility(SYSTEM_SETTING_KEYS.sectionBannersVisible),
      getSectionVisibility(SYSTEM_SETTING_KEYS.sectionBrandsVisible),
      getSectionVisibility(SYSTEM_SETTING_KEYS.sectionCategoriesVisible),
      getSectionVisibility(SYSTEM_SETTING_KEYS.sectionRecentlyViewedVisible),
      getSectionVisibility(SYSTEM_SETTING_KEYS.sectionLegalesVisible),
    ]);

  return (
    <>
      {!query && (
        <>
          {bannersVisible && (
            <Suspense fallback={null}>
              <HomeBannerCarouselAsync />
            </Suspense>
          )}

          {(brandsVisible || categoriesVisible || recentlyViewedVisible) && (
            <section className="mb-12">
              {/*{brandsVisible && (
                <>
                  <div className="flex items-center justify-between mb-4 px-2">
                    <h2 className="text-sm font-bold text-slate-400 uppercase tracking-widest">
                      Nuestras Marcas
                    </h2>
                    <Link
                      href="/brand"
                      className="group flex items-center gap-1.5 text-xs font-bold text-primary-600 hover:text-primary-700 transition-colors"
                    >
                      <span className="hidden md:block">Ver todas las marcas</span>
                      <span className="md:hidden">Marcas</span>
                      <IoArrowForwardOutline className="group-hover:translate-x-1 transition-transform" />
                    </Link>
                  </div>
                  <Suspense
                    fallback={
                      <div className="h-28 animate-pulse bg-slate-100 rounded-md" />
                    }
                  >
                    <BrandsGridAsync variant="row" />
                  </Suspense>
                </>
              )}*/}

              {categoriesVisible && (
                <>
                  <div className="flex items-center justify-between mb-4 mt-12 px-2">
                    <h2 className="text-sm font-bold text-slate-400 uppercase tracking-widest">
                      Categorías
                    </h2>
                    <Link
                      href="/categories"
                      className="group flex items-center gap-1.5 text-xs font-bold text-primary-600 hover:text-primary-700 transition-colors"
                    >
                      <span className="hidden md:block">Ver todas las categorías</span>
                      <span className="md:hidden">Todas</span>
                      <IoArrowForwardOutline className="group-hover:translate-x-1 transition-transform" />
                    </Link>
                  </div>
                  <Suspense
                    fallback={
                      <div className="h-40 animate-pulse bg-slate-100 rounded-md mb-12" />
                    }
                  >
                    <CategoryGridHomeAsync />
                  </Suspense>
                </>
              )}

              {/*{recentlyViewedVisible && <RecentlyViewedProducts />}*/}
            </section>
          )}
        </>
      )}

      <div className="flex items-center justify-between mb-4 px-2">
        <Title
          id="tienda"
          title={query ? `Resultados para "${query}"` : "Tienda"}
          subtitle={query ? "Productos encontrados" : "Todos los productos"}
          className="mb-2"
        />
      </div>

      <div className="flex justify-end mb-4">
        <SortSelector />
      </div>

      <div className={query ? "lg:flex lg:items-start lg:gap-6" : ""}>
        {query && filterOptions && (
          <ProductFilters
            brands={filterOptions.brands}
            categories={filterOptions.categories}
            discountCount={filterOptions.discountCount}
          />
        )}

        <div className="min-w-0 flex-1">
          <Suspense fallback={<ProductGridSkeleton />}>
            <ProductListAsync
              page={page}
              query={query}
              sort={sort}
              categoryId={categoryId}
              categoryIds={categoryIds}
              brandId={brandId}
              brandIds={brandIds}
              brandName={brandName}
              minPrice={minPrice}
              maxPrice={maxPrice}
              discountOnly={discountOnly}
              scrollTargetId="tienda"
            />
          </Suspense>
        </div>
      </div>

      {!query && legalesVisible && <HomeSupportLinks />}
    </>
  );
}
