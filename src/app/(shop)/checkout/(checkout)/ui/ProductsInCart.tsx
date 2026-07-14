'use client';

import { useEffect, useState } from 'react';

import { ProductImage } from '@/components';

import { useCartStore } from '@/store';
import { currencyFormat } from '@/utils';
import { BolivarReference } from '@/components';
import { useExchangeRate } from '@/hooks/useExchangeRate';



export const ProductsInCart = () => {
  const exchangeState = useExchangeRate();
  const quote = exchangeState?.quote ?? null;



  const [loaded, setLoaded] = useState(false);
  const productsInCart = useCartStore( state => state.cart );


  useEffect(() => {
    setLoaded(true);
  }, []);




  if( !loaded ) {
    return <p>Cargando...</p>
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
            <span>
              {product.title} ({product.quantity})
            </span>
            <p className="text-sm text-gray-600">
              {
                product.variantOptions
                  ? Object.entries(product.variantOptions).map(([key, value]) => `${key}: ${value}`).join(', ')
                  : ''
              }
            </p>

            <p className="font-bold">
              {currencyFormat(product.price * product.quantity)}
            </p>
            <BolivarReference
              amountUsd={product.price * product.quantity}
              quote={quote}
              className="text-xs"
            />
          </div>
        </div>
      ))}
    </>
  );
};
