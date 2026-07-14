"use client";

import { Pagination, ProductImage } from "@/components";
import type { AdminProductsListData } from "@/hooks/useAdminProductsQuery";
import { useAdminProductsQuery } from "@/hooks/useAdminProductsQuery";
import type { ExchangeRateQuote } from "@/interfaces";
import { StatusBadge } from "@/components/ui/badge/StatusBadge";
import { bolivarFormat, currencyFormat, usdToBolivares } from "@/utils";
import clsx from "clsx";
import Link from "next/link";
import { DeleteProductButton } from "./DeleteProductButton";

interface ProductsTableParams {
  page: number;
  query?: string;
  categoryId?: string;
  sort?: string;
}

interface Props {
  initialData: AdminProductsListData;
  params: ProductsTableParams;
  exchangeQuote?: ExchangeRateQuote | null;
}

export const ProductsTable = ({
  initialData,
  params,
  exchangeQuote,
}: Props) => {
  const { data } = useAdminProductsQuery({ params, initialData });
  const { products, totalPages } = data;

  return (
    <div className="bg-white rounded-md shadow-premium border border-slate-100 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-100">
          <thead className="bg-slate-50/50">
            <tr>
              <th
                scope="col"
                className="px-6 py-4 text-left text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em]"
              >
                Imagen
              </th>
              <th
                scope="col"
                className="px-6 py-4 text-left text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em]"
              >
                Producto
              </th>
              <th
                scope="col"
                className="px-6 py-4 text-left text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em]"
              >
                Precio
              </th>
              <th
                scope="col"
                className="px-6 py-4 text-left text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em]"
              >
                descuentos
              </th>
              <th
                scope="col"
                className="px-6 py-4 text-left text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em]"
              >
                Inventario
              </th>
              <th
                scope="col"
                className="px-6 py-4 text-left text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em]"
              >
                Características
              </th>
              <th
                scope="col"
                className="px-6 py-4 text-center text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em]"
              >
                Estado
              </th>
              <th
                scope="col"
                className="px-6 py-4 text-center text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em]"
              >
                Acciones
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-slate-100">
            {products.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-6 py-20 text-center">
                  <p className="text-slate-400 font-medium">
                    No se encontraron productos con los filtros seleccionados
                  </p>
                </td>
              </tr>
            ) : (
              products.map((product) => {
                const hasActiveDiscount =
                  product.discount > 0 &&
                  (!product.discountEndsAt ||
                    new Date(product.discountEndsAt) > new Date());

                return (
                  <tr
                    key={product.id}
                    className="group hover:bg-slate-50/50 transition-colors duration-200"
                  >
                    <td className="px-6 py-5 whitespace-nowrap">
                      <Link
                        href={`/product/${product.slug}`}
                        className="block relative h-16 w-16 group/img"
                      >
                        <ProductImage
                          src={product.ProductImage[0]?.url}
                          width={80}
                          height={80}
                          alt={product.title}
                          className="h-16 w-16 object-cover rounded-md shadow-sm border border-slate-100 group-hover/img:scale-105 transition-transform"
                        />
                      </Link>
                    </td>
                    <td className="px-6 py-5 whitespace-nowrap">
                      <div className="flex flex-col">
                        <Link
                          href={`/admin/product/${product.slug}`}
                          className="text-sm font-bold text-slate-900 hover:text-primary-600 transition-colors max-w-[180px] truncate"
                          title={product.title}
                        >
                          {product.title}
                        </Link>
                        <span className="text-[10px] font-bold text-primary-500 uppercase tracking-tighter mt-0.5">
                          {product.category?.name || "Sin Categoría"}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-5 whitespace-nowrap">
                      <div className="flex flex-col gap-1">
                        <span className="inline-flex items-center w-fit px-2.5 py-1 rounded-md text-sm font-bold bg-slate-100 text-slate-900 border border-slate-200">
                          {currencyFormat(product.price)}
                        </span>
                        {exchangeQuote && (
                          <span className="text-xs font-bold text-emerald-700">
                            {bolivarFormat(
                              usdToBolivares(product.price, exchangeQuote.rate),
                            )}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-5 whitespace-nowrap">
                      {hasActiveDiscount ? (
                        <div className="flex flex-col">
                          <span className="text-[11px] font-bold text-red-600 bg-red-50 border border-red-100 px-2 py-0.5 rounded-md inline-block w-fit">
                            -{product.discount}% OFF
                          </span>
                          {product.discountEndsAt && (
                            <span className="text-[9px] font-bold text-slate-400 mt-1 tracking-wider uppercase">
                              Hasta el{" "}
                              {new Date(
                                product.discountEndsAt,
                              ).toLocaleDateString("es-ES")} {" "}
                              a las{" "}
                              {new Date(
                                product.discountEndsAt,
                              ).toLocaleTimeString("en-US", {
                                hour: "numeric",
                                minute: "2-digit",
                                hour12: true,
                              })}
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className="text-xs font-bold text-slate-300">
                          -
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-5 whitespace-nowrap">
                      <div className="flex items-center">
                        <span
                          className={clsx(
                            "h-2.5 w-2.5 rounded-full mr-2 shadow-sm",
                            product.inStock <= 5
                              ? "bg-red-500 animate-pulse"
                              : product.inStock <= 15
                                ? "bg-orange-400"
                                : "bg-green-500",
                          )}
                        />
                        <span
                          className={clsx(
                            "text-sm font-bold",
                            product.inStock <= 5
                              ? "text-red-600"
                              : "text-slate-700",
                          )}
                        >
                          {product.inStock} uds.
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-5 whitespace-nowrap">
                      <div className="flex flex-wrap gap-1">
                        {Object.keys((product.attributes as object) ?? {})
                          .length > 0 ? (
                          Object.keys(
                            (product.attributes as object) ?? {},
                          ).map((attr) => (
                            <span
                              key={attr}
                              className="px-2 py-0.5 bg-primary-50 text-primary-600 rounded-md text-[10px] font-bold uppercase tracking-wider"
                            >
                              {attr}
                            </span>
                          ))
                        ) : (
                          <span className="text-[10px] text-slate-300 font-medium italic">
                            Sin atributos
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-5 whitespace-nowrap text-center">
                      <StatusBadge isActive={product.isActive} />
                    </td>
                    <td className="px-6 py-5 whitespace-nowrap text-center">
                      <DeleteProductButton
                        productId={product.id}
                        productTitle={product.title}
                        isActive={product.isActive}
                        hasOrders={product._count.OrderItem > 0}
                      />
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <div className="px-6 py-6 border-t border-slate-100 bg-slate-50/30">
        <Pagination totalPages={totalPages} />
      </div>
    </div>
  );
};
