'use client';

import Link from 'next/link';
import { BolivarReference, ProductImage } from '@/components';
import { Product } from '@/interfaces';
import { useExchangeRate } from '@/hooks/useExchangeRate';
import { useProductRoutePrefetch } from '@/hooks/useProductRoutePrefetch';

interface Props {
  product: Product;
}

export const RecentlyViewedCard = ({ product }: Props) => {
  const exchangeState = useExchangeRate();
  const { prefetchHandlers } = useProductRoutePrefetch(product.slug);
  const quote = exchangeState?.quote ?? null;
  const mainImage = product.images[0] || 'no-image.jpg';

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
      className="motion-card group relative flex w-32 flex-shrink-0 flex-col rounded-md border border-slate-100 bg-white hover:border-primary-200 hover:shadow-lg focus:outline-none focus-visible:ring-4 focus-visible:ring-primary-100 sm:w-40"
    >
      {/* Image Container */}
      <div className="relative aspect-square overflow-hidden p-2 bg-slate-50/50">
        <ProductImage
          src={mainImage}
          alt={product.title}
          className="h-full w-full object-contain mix-blend-multiply transition-transform duration-300 ease-[var(--ease-out-emil)] group-hover:scale-105"
          width={150}
          height={150}
        />
        
        {isDiscountActive && (
          <div className="animate-scale-in absolute right-1 top-1 rounded-sm bg-red-600 px-1 py-0.5 text-[8px] font-black uppercase text-white">
            -{product.discount}%
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-2 flex flex-col flex-grow">
        <h3 className="line-clamp-1 text-[10px] font-medium text-slate-600 transition-colors duration-150 ease-[var(--ease-out-emil)] group-hover:text-primary-600 sm:text-xs">
          {product.title}
        </h3>
        
        <div className="mt-1 min-h-10 flex flex-col justify-center">
          {isDiscountActive ? (
            <>
              <span className="text-[8px] text-slate-400 line-through leading-none">
                ${product.price.toLocaleString('es-ES')}
              </span>
              <span className="text-xs sm:text-sm font-bold text-red-600 leading-tight">
                ${finalPrice.toLocaleString('es-ES', { maximumFractionDigits: 0 })}
              </span>
              <BolivarReference amountUsd={finalPrice} quote={quote} className="text-[8px]" />
            </>
          ) : (
            <>
              <span className="text-xs sm:text-sm font-bold text-slate-900 leading-tight">
                ${product.price.toLocaleString('es-ES')}
              </span>
              <BolivarReference amountUsd={product.price} quote={quote} className="text-[8px]" />
            </>
          )}
        </div>
      </div>
    </Link>
  );
};
