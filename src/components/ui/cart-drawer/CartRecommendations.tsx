"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { IoEyeOutline } from "react-icons/io5";

import { currencyFormat } from "@/utils";
import { useUIStore } from "@/store";
import { useExchangeRate } from "@/hooks/useExchangeRate";
import { BolivarReference } from "@/components";
import { useCartRecommendationsQuery } from "@/hooks/useCatalogQueries";
import { useProductRoutePrefetch } from "@/hooks/useProductRoutePrefetch";
import type { ExchangeRateQuote, Product } from "@/interfaces";

interface Props {
  enabled?: boolean;
}

export const CartRecommendations = ({ enabled = true }: Props) => {
  const exchangeState = useExchangeRate();
  const quote = exchangeState?.quote ?? null;
  const { data: products = [], isPending } = useCartRecommendationsQuery(enabled);
  const scrollRef = useRef<HTMLDivElement>(null);

  const closeCart = useUIStore((state) => state.closeCartDrawer);

  const scroll = (direction: "left" | "right") => {
    if (scrollRef.current) {
      const { scrollLeft, clientWidth } = scrollRef.current;
      const scrollTo =
        direction === "left"
          ? scrollLeft - clientWidth * 0.8
          : scrollLeft + clientWidth * 0.8;

      scrollRef.current.scrollTo({
        left: scrollTo,
        behavior: "smooth",
      });
    }
  };

  if (enabled && isPending) {
    return (
      <div className="pt-8 space-y-4">
        <div className="h-4 w-32 bg-slate-100 rounded animate-pulse" />
        <div className="flex gap-4 overflow-x-hidden">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="flex-shrink-0 w-[220px] h-[100px] bg-slate-50 rounded-md animate-pulse"
            />
          ))}
        </div>
      </div>
    );
  }

  if (products.length === 0) return null;

  return (
    <div className="motion-reveal !mt-0">
      <div className="flex items-center justify-between mb-4 px-1 pt-6 border-t border-slate-100">
        <h3 className="text-[11px] font-semibold text-slate-400 uppercase tracking-[0.1em]">
          También te puede gustar
        </h3>

        <div className="flex items-center gap-2">
          <button
            type="button"
            className="circle-button !w-8 !h-8"
            onClick={() => scroll("left")}
            aria-label="Anterior"
          >
            <svg
              aria-hidden="true"
              width="8"
              className="icon"
              viewBox="0 0 36 36"
            >
              <path
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                d="M35 18H3M19.5 34.5 3 18 19.5 1.5"
              ></path>
            </svg>
          </button>

          <button
            type="button"
            className="circle-button !w-8 !h-8"
            onClick={() => scroll("right")}
            aria-label="Siguiente"
          >
            <svg
              aria-hidden="true"
              width="8"
              className="icon"
              viewBox="0 0 36 36"
            >
              <path
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                d="M1 18h32M16.5 1.5 33 18 16.5 34.5"
              ></path>
            </svg>
          </button>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="flex gap-3 overflow-x-auto pb-4 no-scrollbar snap-x snap-mandatory scroll-smooth p-1"
      >
        {products.map((product, index) => (
          <RecommendationLink
            key={product.id}
            product={product}
            index={index}
            quote={quote}
            onClick={closeCart}
          />
        ))}
      </div>
    </div>
  );
};

interface RecommendationLinkProps {
  product: Product;
  index: number;
  quote: ExchangeRateQuote | null;
  onClick: () => void;
}

const RecommendationLink = ({
  product,
  index,
  quote,
  onClick,
}: RecommendationLinkProps) => {
  const { prefetchHandlers } = useProductRoutePrefetch(product.slug);

  return (
    <Link
      href={`/product/${product.slug}`}
      onClick={onClick}
      prefetch={false}
      {...prefetchHandlers}
      className="motion-card motion-list-item group flex max-h-[100px] w-[240px] flex-shrink-0 snap-start gap-3 rounded-md border border-slate-100/50 bg-slate-50 p-3 hover:border-primary-100 hover:bg-white hover:shadow-lg hover:shadow-primary-600/5"
      style={{ "--motion-delay": `${index * 35}ms` } as CSSProperties}
    >
      <div className="flex-shrink-0 relative overflow-hidden rounded-md bg-white border border-slate-100">
        <Image
          src={product.images[0]}
          alt={product.title}
          width={65}
          height={65}
          className="object-cover transition-transform duration-300 ease-[var(--ease-out-emil)] group-hover:scale-105"
        />
      </div>

      <div className="flex flex-col justify-between py-0.5 flex-1 min-w-0">
        <div className="space-y-0.5">
          <h4 className="line-clamp-1 text-xs font-medium text-slate-800 transition-colors duration-150 ease-[var(--ease-out-emil)] group-hover:text-primary-600">
            {product.title}
          </h4>

          {(() => {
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
              <div className="flex flex-col">
                {isDiscountActive ? (
                  <div className="flex flex-col leading-tight">
                    <span className="text-[10px] text-slate-400 line-through decoration-slate-300">
                      {currencyFormat(product.price)}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold text-red-600">
                        {currencyFormat(finalPrice)}
                      </span>
                      <span className="bg-red-50 text-red-600 text-[8px] font-black px-1 py-0.5 rounded border border-red-100 uppercase">
                        -{product.discount}%
                      </span>
                    </div>
                    <BolivarReference
                      amountUsd={finalPrice}
                      quote={quote}
                      className="text-[9px]"
                    />
                  </div>
                ) : (
                  <div>
                    <p className="text-xs font-medium text-primary-600">
                      {currencyFormat(product.price)}
                    </p>
                    <BolivarReference
                      amountUsd={product.price}
                      quote={quote}
                      className="text-[9px]"
                    />
                  </div>
                )}
              </div>
            );
          })()}
        </div>

        <h6 className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-slate-400 transition-colors duration-150 ease-[var(--ease-out-emil)] group-hover:text-primary-600">
          <IoEyeOutline size={14} />
          Ver
        </h6>
      </div>
    </Link>
  );
};
