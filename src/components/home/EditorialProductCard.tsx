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

/**
 * Minimalist editorial product card (Nomen Nescio inspired).
 * Monochrome, borderless, generous whitespace. Image swaps on hover,
 * name + price below in clean typography. Uses real product data.
 */
export const EditorialProductCard = ({ product, index = 0 }: Props) => {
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
      className="motion-list-item group flex flex-col focus:outline-none"
      style={
        {
          "--motion-delay": `${Math.min(index, 12) * 40}ms`,
        } as CSSProperties
      }
    >
      {/* Image */}
      <div className="relative aspect-[3/4] overflow-hidden bg-neutral-50">
        <ProductImage
          src={mainImage}
          alt={product.title}
          width={600}
          height={800}
          className={`absolute inset-0 h-full w-full object-cover transition-[opacity,transform] duration-500 ease-[var(--ease-out-emil)] group-hover:scale-[1.03] ${
            hasSecondImage ? "group-hover:opacity-0" : ""
          }`}
        />
        {hasSecondImage && (
          <ProductImage
            src={hoverImage}
            alt={product.title}
            width={600}
            height={800}
            className="absolute inset-0 h-full w-full object-cover opacity-0 transition-[opacity,transform] duration-500 ease-[var(--ease-out-emil)] group-hover:scale-[1.03] group-hover:opacity-100"
          />
        )}

        {product.inStock === 0 && (
          <span className="absolute left-3 top-3 z-10 bg-neutral-900 px-2 py-1 text-[9px] font-medium uppercase tracking-[0.2em] text-white">
            Agotado
          </span>
        )}
        {isDiscountActive && (
          <span className="absolute right-3 top-3 z-10 bg-white px-2 py-1 text-[9px] font-semibold uppercase tracking-[0.2em] text-neutral-900">
            -{product.discount}%
          </span>
        )}
      </div>

      {/* Info */}
      <div className="flex items-start justify-between gap-3 pt-3">
        <div className="min-w-0">
          {product.brand?.name && (
            <p className="mb-0.5 truncate text-[10px] uppercase tracking-[0.2em] text-neutral-400">
              {product.brand.name}
            </p>
          )}
          <h3 className="truncate text-sm font-normal tracking-tight text-neutral-900 transition-colors duration-300 group-hover:text-neutral-500">
            {product.title}
          </h3>
        </div>

        <div className="shrink-0 text-right">
          {isDiscountActive ? (
            <div className="leading-tight">
              <span className="block text-[11px] text-neutral-400 line-through">
                ${product.price.toLocaleString("es-ES", { minimumFractionDigits: 0 })}
              </span>
              <span className="block text-sm font-medium text-neutral-900">
                ${finalPrice.toLocaleString("es-ES", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}
              </span>
            </div>
          ) : (
            <span className="block text-sm font-medium text-neutral-900">
              ${product.price.toLocaleString("es-ES", { minimumFractionDigits: 0 })}
            </span>
          )}
          <BolivarReference
            amountUsd={finalPrice}
            quote={quote}
            className="text-[10px] text-neutral-400"
          />
        </div>
      </div>
    </Link>
  );
};
