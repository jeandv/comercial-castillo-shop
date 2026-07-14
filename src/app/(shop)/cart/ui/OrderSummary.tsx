"use client";

import { useCartStore } from "@/store";
import { currencyFormat } from "@/utils";
import { BolivarReference } from "@/components";
import { useExchangeRate } from "@/hooks/useExchangeRate";
import { useRouter } from 'next/navigation';
import { useEffect, useState } from "react";

export const OrderSummary = () => {
  const exchangeState = useExchangeRate();
  const quote = exchangeState?.quote ?? null;

  const router = useRouter();

  const [loaded, setLoaded] = useState(false);
  const { itemsInCart, subTotal, tax, total, totalSavings } = useCartStore((state) =>
    state.getSummaryInformation()
  );

  useEffect(() => {
    setLoaded(true);
  }, []);


  useEffect(() => {

    if ( itemsInCart === 0 && loaded === true )   {
      router.replace('/empty')
    }


  }, [itemsInCart, loaded, router]);



  if (!loaded) return <p>Cargando...</p>;

  return (
    <div className="grid grid-cols-2">
      <span>No. Productos</span>
      <span className="text-right">
        {itemsInCart === 1 ? "1 artículo" : `${itemsInCart} artículos`}
      </span>

      <span>Subtotal</span>
      <span className="text-right">
        {currencyFormat(subTotal)}
        <BolivarReference
          amountUsd={subTotal}
          quote={quote}
          className="block text-xs"
        />
      </span>

      {totalSavings > 0 && (
        <>
          <span className="text-green-600 font-bold">Ahorro total</span>
          <span className="text-right text-green-600 font-bold">
            -{currencyFormat(totalSavings)}
          </span>
        </>
      )}

      <span>Impuestos (15%)</span>
      <span className="text-right">
        {currencyFormat(tax)}
        <BolivarReference amountUsd={tax} quote={quote} className="block" />
      </span>

      <span className="mt-5 text-2xl">Total:</span>
      <span className="mt-5 text-2xl text-right">
        {currencyFormat(total)}
        <BolivarReference
          amountUsd={total}
          quote={quote}
          className="block text-sm"
          showRate
        />
      </span>
    </div>
  );
};
