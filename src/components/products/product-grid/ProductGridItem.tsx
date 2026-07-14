"use client";

import Link from "next/link";
import type { CSSProperties } from "react";
import { BolivarReference, ProductImage } from "@/components";

import { Product } from "@/interfaces";
import { useExchangeRate } from "@/hooks/useExchangeRate";
import { useProductRoutePrefetch } from "@/hooks/useProductRoutePrefetch";

interface Props {
  product: Product;
  index?: number;
}

export const ProductGridItem = ({ product, index = 0 }: Props) => {
  const exchangeState = useExchangeRate();
  const { prefetchHandlers } = useProductRoutePrefetch(product.slug);
  const quote = exchangeState?.quote ?? null;
  const mainImage = product.images[0] || "no-image.jpg";
  const hoverImage = product.images[1];
  const hasSecondImage = !!hoverImage;

  const isDiscountActive = !!(
    product.discount &&
    product.discount > 0 &&
    product.discountEndsAt &&
    new Date(product.discountEndsAt) > new Date()
  );
  const finalPrice =
    isDiscountActive && product.discount
      ? product.price - product.price * (product.discount / 100)
      : product.price;

  return (
    <Link
      href={`/product/${product.slug}`}
      prefetch={false}
      {...prefetchHandlers}
      className="motion-card motion-list-item group relative flex h-64 flex-col overflow-hidden rounded-md border border-slate-100 bg-white hover:border-primary-200 hover:shadow-xl hover:shadow-slate-200/50 focus:outline-none focus-visible:ring-4 focus-visible:ring-primary-100 lg:h-96"
      style={
        {
          "--motion-delay": `${Math.min(index, 10) * 35}ms`,
        } as CSSProperties
      }
    >
      {/* Image Container */}
      <div className="relative aspect-[4/5] overflow-hidden bg-white p-2">
        <div className="block h-full w-full relative">
          <ProductImage
            src={mainImage}
            alt={product.title}
            className={`absolute inset-0 h-full w-full object-contain mix-blend-multiply transition-[opacity,transform,filter] duration-300 ease-[var(--ease-out-emil)] group-hover:scale-[1.04] group-hover:saturate-[1.03] ${hasSecondImage ? "group-hover:opacity-0 group-hover:blur-[1px]" : ""}`}
            width={400}
            height={400}
          />
          {hasSecondImage && (
            <ProductImage
              src={hoverImage}
              alt={product.title}
              className="absolute inset-0 h-full w-full object-contain opacity-0 mix-blend-multiply transition-[opacity,transform,filter] duration-300 ease-[var(--ease-out-emil)] group-hover:scale-[1.04] group-hover:opacity-100 group-hover:saturate-[1.03]"
              width={400}
              height={400}
            />
          )}
        </div>

        {/* Discount Badge or Status if needed */}
        {/* Status Badge */}
        {product.inStock === 0 && (
          <div className="animate-scale-in absolute left-2 top-2 z-10 rounded-md bg-slate-900/80 px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wider text-white backdrop-blur-sm sm:px-2 sm:py-1 sm:text-[10px]">
            Sin Stock
          </div>
        )}

        {/* Discount Badge */}
        {isDiscountActive && (
          <div className="animate-scale-in absolute right-2 top-2 z-10 rounded-md bg-red-600 px-2 py-1 text-[10px] font-black uppercase tracking-wider text-white shadow-md sm:text-xs">
            -{product.discount}% OFF
          </div>
        )}
      </div>

      {/* Info Container */}
      <div className="p-2 sm:p-[0.7rem] flex flex-col flex-grow bg-white border-t border-slate-50">
        {product.brand && (
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">
            {product.brand.name}
          </span>
        )}
        <div className="mb-1">
          <h3 className="line-clamp-2 text-xs font-medium leading-snug text-slate-600 transition-colors duration-200 ease-[var(--ease-out-emil)] group-hover:text-primary-600 sm:text-sm">
            {product.title}
          </h3>
        </div>

        <div className="mt-auto pt-2 space-y-1 sm:space-y-3">
          <div className="flex flex-col">
            {isDiscountActive ? (
              <div className="flex flex-col leading-tight">
                <span className="text-xs sm:text-sm text-slate-400 line-through decoration-slate-300 font-medium">
                  $
                  {product.price.toLocaleString("es-ES", {
                    minimumFractionDigits: 0,
                  })}
                </span>
                <span className="text-lg sm:text-2xl font-black text-red-600 tracking-tight">
                  $
                  {finalPrice.toLocaleString("es-ES", {
                    minimumFractionDigits: 0,
                    maximumFractionDigits: 2,
                  })}
                </span>
                <BolivarReference
                  amountUsd={finalPrice}
                  quote={quote}
                  className="text-[10px] sm:text-xs"
                />
                <div className="flex justify-between items-center mt-0.5">
                  <span className="text-[8px] sm:text-[9px] text-red-500 font-bold uppercase tracking-tight">
                    Hasta{" "}
                    {new Date(product.discountEndsAt!).toLocaleDateString(
                      "es-ES",
                    )}{" "}
                    {new Date(product.discountEndsAt!).toLocaleTimeString(
                      "en-US",
                      { hour: "numeric", minute: "2-digit", hour12: true },
                    )}
                  </span>
                </div>
              </div>
            ) : (
              <div className="flex flex-col leading-tight">
                <div className="flex justify-between items-center">
                  <span className="text-lg sm:text-2xl font-black text-slate-900 tracking-tight">
                    $
                    {product.price.toLocaleString("es-ES", {
                      minimumFractionDigits: 0,
                    })}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <BolivarReference
                    amountUsd={product.price}
                    quote={quote}
                    className="text-[10px] sm:text-xs"
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
};
