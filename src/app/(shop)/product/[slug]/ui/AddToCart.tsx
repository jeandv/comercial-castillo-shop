"use client";

import { useState } from "react";

import {
  QuantitySelector,
  VariantSelector,
  WhatsAppButton,
  WishlistButton,
  CasheaBanner,
} from "@/components";
import { IoCartOutline } from "react-icons/io5";
import type { CartProduct, Product } from "@/interfaces";
import { useCartStore, useUIStore } from "@/store";
import { buildWhatsAppProductUrl } from "@/utils";
import { usdToBolivares } from "@/utils";
import { useBuyNow } from "@/hooks/useBuyNow";
import { useExchangeRate } from "@/hooks/useExchangeRate";

interface Props {
  product: Product;
  initialIsInWishlist?: boolean;
  whatsappPhone: string;
}

export const AddToCart = ({ product, initialIsInWishlist = false, whatsappPhone }: Props) => {
  const exchangeState = useExchangeRate();
  const quote = exchangeState?.quote ?? null;
  const addProductToCart = useCartStore((state) => state.addProductTocart);
  const showCartToast = useUIStore((state) => state.showCartToast);

  const [selectedOptions, setSelectedOptions] = useState<
    Record<string, string>
  >({});
  const [quantity, setQuantity] = useState<number>(1);
  const [posted, setPosted] = useState(false);
  const [isAddingToCart, setIsAddingToCart] = useState(false);

  const onOptionChanged = (name: string, value: string) => {
    setSelectedOptions((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const areAllOptionsSelected = (): boolean => {
    const attributeNames = Object.keys(product.attributes ?? {});
    return attributeNames.every((name) => selectedOptions[name]);
  };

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

  // ── "Comprar Ahora" independent state ──────────────────────────────────────
  const { isBuyingNow, postedBuyNow, buyNow } = useBuyNow({
    product,
    quantity,
    finalPrice,
    selectedOptions,
    areAllOptionsSelected,
  });

  // ── "Agregar al carrito" handler ───────────────────────────────────────────
  const addToCart = async () => {
    setPosted(true);

    if (!areAllOptionsSelected()) return;

    setIsAddingToCart(true);

    const cartProduct: CartProduct = {
      id: product.id,
      slug: product.slug,
      title: product.title,
      price: finalPrice,
      quantity: quantity,
      inStock: product.inStock,
      variantOptions: selectedOptions,
      image: product.images[0],
      discount: isDiscountActive ? product.discount : undefined,
      originalPrice: product.price,
    };

    // Brief loading moment so the spinner is perceptible (sync operation)
    await new Promise((resolve) => setTimeout(resolve, 380));

    addProductToCart(cartProduct);
    showCartToast(product.title);
    useUIStore.getState().openCartDrawer();

    setIsAddingToCart(false);
    setPosted(false);
    setQuantity(1);
    setSelectedOptions({});
  };

  const whatsappUrl = buildWhatsAppProductUrl({
    phone: whatsappPhone,
    title: product.title,
    price: finalPrice,
    priceBs: quote ? usdToBolivares(finalPrice, quote.rate) : undefined,
    exchangeRateSource: quote?.label,
    slug: product.slug,
  });

  // Show the validation error if either button was clicked without all options selected
  const showValidationError =
    (posted || postedBuyNow) && !areAllOptionsSelected();

  return (
    <div className="motion-reveal flex flex-col space-y-8">
      {/* Validation error — shared between both action buttons */}
      {showValidationError && (
        <div className="animate-shake rounded-md border border-red-100 bg-red-50 p-3">
          <span className="text-sm text-red-600 font-medium">
            Por favor selecciona todas las especificaciones*
          </span>
        </div>
      )}

      {/* Selector de Variantes */}
      <VariantSelector
        attributes={product.attributes}
        selectedOptions={selectedOptions}
        onOptionChanged={onOptionChanged}
      />

      {/* Selector de Cantidad y Agregar al carrito */}
      <div className="space-y-3">
        <span className="text-xs font-medium uppercase tracking-widest text-slate-400 block">
          Cantidad
        </span>
        <div className="flex flex-row items-center gap-3">
          <QuantitySelector
            quantity={quantity}
            maxQuantity={product.inStock}
            onQuantityChanged={setQuantity}
          />

          {/* Agregar al carrito */}
          <button
            onClick={addToCart}
            disabled={isAddingToCart}
            className="btn-premium group flex-1 border-2 border-black bg-transparent text-black hover:bg-slate-50"
          >
            {isAddingToCart ? (
              <span className="flex items-center justify-center gap-2">
                <svg
                  className="animate-spin h-5 w-5 text-black"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                  />
                </svg>
                <span className="hidden md:block">Agregando...</span>
              </span>
            ) : (
              <>
                <span className="hidden md:block">Añadir al carrito</span>
                <IoCartOutline size={22} />
              </>
            )}
          </button>

          {/* Wishlist */}
          <WishlistButton
            productId={product.id}
            productTitle={product.title}
            initialIsInWishlist={initialIsInWishlist}
          />
        </div>
      </div>

      {/* Botones de Pago Directo */}
      <div className="pt-2 space-y-3">
        {/* Comprar Ahora */}
        <button
          onClick={buyNow}
          disabled={isBuyingNow}
          className="btn-premium group w-full bg-slate-900 text-white hover:bg-slate-800"
        >
          {isBuyingNow ? (
            <span className="flex items-center justify-center gap-2">
              <svg
                className="animate-spin h-5 w-5 text-white"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                />
              </svg>
              Preparando...
            </span>
          ) : (
            "Comprar ahora"
          )}
        </button>

        <WhatsAppButton
          href={whatsappUrl}
          label="Pedir ahora por WhatsApp"
          className="btn-premium group"
        />

        {/*<CasheaBanner />*/}
      </div>

      {/* Trust Badges */}
      <div className="flex items-center justify-between pb-6">
        <div className="flex items-center space-x-2 text-[10px] text-slate-400 font-medium uppercase tracking-wider">
          <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
          <span>En Stock</span>
        </div>
        <div className="flex items-center space-x-2 text-[10px] text-slate-400 font-medium uppercase tracking-wider">
          <span className="w-1.5 h-1.5 bg-primary-500 rounded-full" />
          <span>Pago Seguro</span>
        </div>
      </div>
    </div>
  );
};
