import {
  getPaginatedProductsWithImages,
  getCategories,
  getBrands,
  getBulkDiscounts,
} from "@/actions";
import {
  Title,
  AdminProductFilters,
  BreadcrumbAdmin,
} from "@/components";
import Link from "next/link";
import { IoAddOutline } from "react-icons/io5";
import { AdminCouponsPanel } from "./ui/AdminCouponsPanel";
import { DiscountsManagementPanel } from "./ui/DiscountsManagementPanel";
import { AdminProductsSubnav } from "./ui/AdminProductsSubnav";
import prisma from "@/lib/prisma";
import { Suspense } from "react";
import { TableSkeleton } from "@/components/ui/skeletons/TableSkeleton";
import { mapAdminCoupon } from "@/lib/coupons/map-admin-coupon";
import { getExchangeRateDisplayState } from "@/lib/exchange/rates";
import { ProductsTable } from "./ui/ProductsTable";

interface Props {
  searchParams: {
    page?: string;
    query?: string;
    categoryId?: string;
    sort?: string;
    section?: string;
  };
}

export default async function ProductsPage({ searchParams }: Props) {
  const [categories, brands, coupons, bulkDiscountsResponse] =
    await Promise.all([
      getCategories(),
      getBrands(),
      prisma.coupon.findMany({
        orderBy: [
          { isActive: "desc" },
          { expiresAt: "asc" },
          { createdAt: "desc" },
        ],
        include: {
          category: {
            select: {
              id: true,
              name: true,
            },
          },
          brand: {
            select: {
              id: true,
              name: true,
            },
          },
          product: {
            select: {
              id: true,
              title: true,
            },
          },
          _count: {
            select: {
              usages: true,
            },
          },
        },
      }),
      getBulkDiscounts(),
    ]);

  const bulkDiscounts = bulkDiscountsResponse.ok
    ? (bulkDiscountsResponse.discounts ?? [])
    : [];

  const activeDiscountsCount = await prisma.product.count({
    where: {
      discount: { gt: 0 },
      OR: [{ discountEndsAt: null }, { discountEndsAt: { gt: new Date() } }],
    },
  });

  const hasActiveDiscounts = activeDiscountsCount > 0;
  const currentSection =
    searchParams.section === "discounts" || searchParams.section === "coupons"
      ? searchParams.section
      : "products";

  return (
    <div className="animate-fade-in pb-10">
      <BreadcrumbAdmin items={[{ label: "Gestión de productos" }]} />

      <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
        <Title
          title="Gestión de Productos"
          subtitle="Administra tu catálogo, promociones y cupones desde un solo lugar"
          className="mb-0"
        />
      </div>

      <AdminProductsSubnav
        currentSection={currentSection}
        searchParams={{
          page: searchParams.page,
          query: searchParams.query,
          categoryId: searchParams.categoryId,
          sort: searchParams.sort,
          section: searchParams.section,
        }}
      />

      {currentSection === "products" && (
        <>
          <div className="flex items-center gap-3 flex-wrap justify-center mb-8">
            <Link
              href="/admin/product/new"
              className="btn-primary flex items-center shadow-premium hover:shadow-primary-200"
            >
              <IoAddOutline className="mr-2 w-5 h-5" />
              Crear un nuevo producto
            </Link>
          </div>
          <AdminProductFilters categories={categories} />
          <Suspense
            key={JSON.stringify(searchParams)}
            fallback={<TableSkeleton />}
          >
            <ProductsTableContent searchParams={searchParams} />
          </Suspense>
        </>
      )}

      {currentSection === "discounts" && (
        <DiscountsManagementPanel
          categories={categories}
          brands={brands}
          hasActiveDiscounts={hasActiveDiscounts}
          bulkDiscounts={bulkDiscounts}
        />
      )}

      {currentSection === "coupons" && (
        <AdminCouponsPanel
          coupons={coupons.map(mapAdminCoupon)}
          categories={categories}
          brands={brands}
        />
      )}
    </div>
  );
}

async function ProductsTableContent({
  searchParams,
}: {
  searchParams: Props["searchParams"];
}) {
  const page = searchParams.page ? parseInt(searchParams.page) : 1;
  const { query, categoryId, sort } = searchParams;
  const [exchangeState, initialData] = await Promise.all([
    getExchangeRateDisplayState(),
    getPaginatedProductsWithImages({
      page,
      query,
      categoryId,
      sort,
      includeInactive: true,
    }),
  ]);

  return (
    <ProductsTable
      initialData={initialData}
      params={{ page, query, categoryId, sort }}
      exchangeQuote={exchangeState.quote}
    />
  );
}
