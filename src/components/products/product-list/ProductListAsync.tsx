import { redirect } from "next/navigation";
import { getPaginatedProductsWithImages } from "@/actions";
import { ProductGrid } from "../product-grid/ProductGrid";
import { Pagination } from "@/components";

interface Props {
  page?: string;
  query?: string;
  sort?: string;
  categoryId?: string;
  categoryIds?: string;
  brandId?: string;
  brandIds?: string;
  brandName?: string;
  minPrice?: string;
  maxPrice?: string;
  discountOnly?: string;
  scrollTargetId?: string;
}

const parseIdList = (value?: string) =>
  value
    ?.split(",")
    .map((item) => item.trim())
    .filter(Boolean) ?? [];

export const ProductListAsync = async ({
  page: pageStr,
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
  scrollTargetId,
}: Props) => {
  const page = pageStr ? parseInt(pageStr) : 1;
  const selectedCategoryIds = Array.from(
    new Set([...parseIdList(categoryIds), ...(categoryId ? [categoryId] : [])]),
  );
  const selectedBrandIds = Array.from(
    new Set([...parseIdList(brandIds), ...(brandId ? [brandId] : [])]),
  );

  const { products, totalPages } = await getPaginatedProductsWithImages({
    page,
    query,
    sort,
    categoryIds: selectedCategoryIds,
    brandIds: selectedBrandIds,
    brandName,
    minPrice: minPrice ? parseFloat(minPrice) : undefined,
    maxPrice: maxPrice ? parseFloat(maxPrice) : undefined,
    discountOnly: discountOnly === "1",
  });

  // Solo redirigir cuando se pidió una página de paginación fuera de rango
  // (page > 1). Con el catálogo vacío en la página 1, NO redirigir: eso genera
  // un loop infinito redirect("/") → "/" → redirect(...) que corrompe el Router
  // de Next y crashea el cliente. En ese caso mostramos el estado vacío.
  if (products.length === 0 && page > 1 && !query && !categoryId && !brandId) {
    redirect("/");
  }

  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 bg-white rounded-md border border-dashed border-slate-300">
        <p className="text-xl font-bold text-slate-400">
          No encontramos productos que coincidan con tu búsqueda
        </p>
        <p className="text-sm text-slate-400 mt-2">
          Intentá con otras palabras clave o revisa la ortografía
        </p>
      </div>
    );
  }

  return (
    <div>
      <ProductGrid products={products} />
      <Pagination totalPages={totalPages} scrollTargetId={scrollTargetId} />
    </div>
  );
};
