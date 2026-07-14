'use client';
import { useEffect, useState } from 'react';

import { useCartStore } from '@/store';
import { BolivarReference, ProductImage, QuantitySelector } from '@/components';
import Link from 'next/link';
import { useExchangeRate } from '@/hooks/useExchangeRate';



export const ProductsInCart = () => {
  const exchangeState = useExchangeRate();
  const quote = exchangeState?.quote ?? null;

  const updateProductQuantity = useCartStore( state => state.updateProductQuantity );
  const removeProduct = useCartStore( state => state.removeProduct );

  const [loaded, setLoaded] = useState(false);
  const productsInCart = useCartStore( state => state.cart );


  useEffect(() => {
    setLoaded(true);
  }, []);




  if( !loaded ) {
    return <p>Loading...</p>
  }

  return (
    <>
      {productsInCart.map((product) => (
        <div key={`${product.slug}-${JSON.stringify(product.variantOptions)}`} className="flex mb-5">
          <ProductImage
            src={product.image}
            width={100}
            height={100}
            style={{
              width: "100px",
              height: "100px",
            }}
            alt={product.title}
            className="mr-5 rounded"
          />

          <div>
            <Link
              className="hover:underline cursor-pointer"
              href={`/product/${product.slug} `}>
              {product.title}
            </Link>

            <p className="text-sm text-gray-600">
              {
                product.variantOptions
                  ? Object.entries(product.variantOptions).map(([key, value]) => `${key}: ${value}`).join(', ')
                  : ''
              }
            </p>

            <div className="flex flex-col">
              {product.discount && product.originalPrice ? (
                <div className="flex flex-col leading-tight mb-2">
                  <span className="text-xs text-gray-400 line-through decoration-gray-300">
                    ${product.originalPrice}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-red-600">${product.price}</span>
                    <span className="bg-red-50 text-red-600 text-[10px] font-black px-1.5 py-0.5 rounded border border-red-100 uppercase">
                      -{product.discount}%
                    </span>
                  </div>
                  <BolivarReference
                    amountUsd={product.price * product.quantity}
                    quote={quote}
                    className="text-xs"
                  />
                </div>
              ) : (
                <div className="mb-2">
                  <p className="font-bold">${product.price}</p>
                  <BolivarReference
                    amountUsd={product.price * product.quantity}
                    quote={quote}
                    className="text-xs"
                  />
                </div>
              )}
            </div>
            <QuantitySelector
              quantity={product.quantity}
              maxQuantity={product.inStock > 0 ? product.inStock : undefined}
              onQuantityChanged={quantity => updateProductQuantity(product, quantity)}
            />

            <button
              onClick={() => removeProduct(product)}
              className="underline mt-3">Remover</button>
          </div>
        </div>
      ))}
    </>
  );
};
