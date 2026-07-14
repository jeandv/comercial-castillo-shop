"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { IoFlashOutline } from "react-icons/io5";

import { currencyFormat } from "@/utils";
import type { SaleProduct } from "@/actions/product/get-products-on-sale";

interface SearchOffersCarouselProps {
  products: SaleProduct[];
}

export function SearchOffersCarousel({ products }: SearchOffersCarouselProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  if (products.length === 0) return null;

  const scroll = (direction: "left" | "right") => {
    if (!scrollRef.current) return;
    const { scrollLeft, clientWidth } = scrollRef.current;
    scrollRef.current.scrollTo({
      left:
        direction === "left"
          ? scrollLeft - clientWidth * 0.8
          : scrollLeft + clientWidth * 0.8,
      behavior: "smooth",
    });
  };

  return (
    <div className="border-t border-slate-100">
      <div className="flex items-center justify-between px-4 pt-3 pb-1.5">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500" />
          </span>
          <IoFlashOutline size={13} className="text-red-500" />
          <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
            Mejores ofertas
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            className="circle-button !w-6 !h-6 !text-[10px]"
            onClick={() => scroll("left")}
            aria-label="Anterior"
          >
            <svg aria-hidden width="6" viewBox="0 0 36 36">
              <path
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                d="M35 18H3M19.5 34.5 3 18 19.5 1.5"
              />
            </svg>
          </button>
          <button
            type="button"
            className="circle-button !w-6 !h-6 !text-[10px]"
            onClick={() => scroll("right")}
            aria-label="Siguiente"
          >
            <svg aria-hidden width="6" viewBox="0 0 36 36">
              <path
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                d="M1 18h32M16.5 1.5 33 18 16.5 34.5"
              />
            </svg>
          </button>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="flex gap-2.5 overflow-x-auto pb-3 px-4 no-scrollbar snap-x snap-mandatory scroll-smooth"
      >
        {products.map((product, index) => {
          const finalPrice =
            product.price - product.price * (product.discount / 100);

          return (
            <Link
              key={product.id}
              href={`/product/${product.slug}`}
              className="motion-card motion-list-item group flex w-[200px] flex-shrink-0 snap-start gap-2.5 rounded-md border border-slate-100/50 bg-slate-50 p-2.5 hover:border-red-100 hover:bg-white hover:shadow-md hover:shadow-red-600/5"
              style={{ "--motion-delay": `${index * 35}ms` } as CSSProperties}
            >
              <div className="flex-shrink-0 relative overflow-hidden rounded-md bg-white border border-slate-100">
                {product.image && (
                  <Image
                    src={product.image}
                    alt={product.title}
                    width={58}
                    height={58}
                    className="object-cover transition-transform duration-300 ease-[var(--ease-out-emil)] group-hover:scale-105"
                  />
                )}
                {/* Discount badge */}
                <span className="absolute top-0.5 left-0.5 bg-red-500 text-white text-[8px] font-black px-1 py-0.5 rounded leading-tight">
                  -{product.discount}%
                </span>
              </div>

              <div className="flex flex-col justify-between py-0.5 flex-1 min-w-0">
                <p className="line-clamp-2 text-xs font-medium leading-tight text-slate-700 transition-colors duration-150 ease-[var(--ease-out-emil)] group-hover:text-primary-600">
                  {product.title}
                </p>
                <div className="flex flex-col mt-1 leading-tight">
                  <span className="text-[10px] text-slate-400 line-through decoration-slate-300">
                    {currencyFormat(product.price)}
                  </span>
                  <span className="text-sm font-bold text-red-600">
                    {currencyFormat(finalPrice)}
                  </span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
