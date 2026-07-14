"use client";

import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { IoCloseOutline, IoCartOutline, IoTrashOutline } from "react-icons/io5";
import clsx from "clsx";

import { useCartStore, useUIStore, useAddressStore } from "@/store";
import { currencyFormat } from "@/utils";
import { useExchangeRate } from "@/hooks/useExchangeRate";
import {
  BolivarReference,
  CartRecommendations,
  IconsPaymentMethods,
  ProductImage,
  QuantitySelector,
} from "@/components";

export const CartDrawer = () => {
  const exchangeState = useExchangeRate();
  const quote = exchangeState?.quote ?? null;
  const router = useRouter();
  const isCartOpen = useUIStore((state) => state.isCartDrawerOpen);
  const closeCart = useUIStore((state) => state.closeCartDrawer);

  const cart = useCartStore((state) => state.cart);
  const totalItems = useCartStore((state) => state.getTotalItems());
  const { subTotal, total, totalSavings } = useCartStore((state) =>
    state.getSummaryInformation(),
  );
  const updateProductQuantity = useCartStore(
    (state) => state.updateProductQuantity,
  );
  const removeProduct = useCartStore((state) => state.removeProduct);

  const address = useAddressStore((state) => state.address);

  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setLoaded(true);

    // Check for query param to open cart (useful for redirects from /cart)
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("cart") === "open") {
        useUIStore.getState().openCartDrawer();

        // Clean up URL without re-rendering everything if possible
        window.history.replaceState({}, "", window.location.pathname);
      }
    }
  }, []);

  const onCheckoutClick = () => {
    closeCart();

    // Smart routing: if address is missing, go to /checkout/address
    // Otherwise, go directly to /checkout
    const isAddressMissing =
      !address.firstName || !address.address || !address.city;

    if (isAddressMissing) {
      router.push("/checkout/address");
    } else {
      router.push("/checkout");
    }
  };

  if (!loaded) return null;

  return (
    <>
      {/* Overlay Background */}
      {isCartOpen && (
        <div
          className="fixed inset-0 z-[100] animate-fade-in bg-slate-900/40 backdrop-blur-[2px]"
          onClick={closeCart}
        />
      )}

      {/* Drawer Panel */}
      <aside
        id="cart-drawer"
        className={clsx(
          "fixed right-0 top-0 z-[110] flex h-screen w-full flex-col bg-white shadow-2xl transition-transform duration-300 ease-[var(--ease-drawer)] sm:w-[600px]",
          {
            "translate-x-full": !isCartOpen,
          },
        )}
      >
        {/* Header */}
        <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-white sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <div className="relative">
              <IoCartOutline size={24} className="text-slate-700" />
              {totalItems > 0 && (
                <span className="absolute -top-2 -right-2 bg-primary-600 text-white text-[10px] font-black w-5 h-5 rounded-full flex items-center justify-center ring-2 ring-white">
                  {totalItems}
                </span>
              )}
            </div>
            <h2 className="text-xl font-bold tracking-tight text-slate-800">
              Carrito {totalItems > 0 && `(${totalItems})`}
            </h2>
          </div>
          <button
            onClick={closeCart}
            className="-mr-2 rounded-full p-2 text-slate-400 transition-[background-color,color,transform] duration-150 ease-[var(--ease-out-emil)] hover:bg-primary-50 hover:text-primary-600 active:scale-95"
            aria-label="Cerrar carrito"
          >
            <IoCloseOutline size={32} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-6 py-4 custom-scrollbar">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-6 animate-fade-in">
              <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center">
                <IoCartOutline size={48} className="text-slate-200" />
              </div>
              <div className="space-y-2">
                <p className="text-lg font-bold text-slate-900">
                  Tu carrito está vacío
                </p>
                <p className="text-sm text-slate-500 max-w-[200px] mx-auto">
                  ¡Explora nuestra tienda y encuentra algo genial hoy mismo!
                </p>
              </div>
              <Link
                href="/"
                onClick={closeCart}
                className="motion-pressable rounded-md bg-primary-600 px-8 py-3 text-sm font-bold text-white shadow-lg hover:bg-primary-700"
              >
                Seguir Comprando
              </Link>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Shipping Warning/Info */}
              <div className="p-4 bg-primary-50 border border-primary-100 rounded-md flex items-start gap-4">
                <div className="bg-primary-100 p-2 rounded-md text-primary-600">
                  <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <line x1="12" x2="12" y1="8" y2="12" />
                    <line x1="12" x2="12.01" y1="16" y2="16" />
                  </svg>
                </div>
                <p className="antialiased font-normal text-md text-primary-700 leading-tight">
                  <strong>Tus artículos no están reservados.</strong> <br />{" "}
                  Finaliza tu compra pronto para no perderlos.
                </p>
              </div>

              {/* Product List */}
              <div className="divide-y divide-slate-50">
                {cart.map((product, index) => (
                  <div
                    key={`${product.slug}-${JSON.stringify(product.variantOptions)}`}
                    className="motion-list-item flex gap-4 py-5"
                    style={
                      {
                        "--motion-delay": `${Math.min(index, 8) * 35}ms`,
                      } as CSSProperties
                    }
                  >
                    <div className="flex-shrink-0 relative group">
                      <ProductImage
                        src={product.image}
                        width={100}
                        height={100}
                        alt={product.title}
                        className="rounded-md object-cover bg-slate-50 border border-slate-100 group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>

                    <div className="flex-1 flex flex-col justify-between py-1">
                      <div>
                        <div className="flex justify-between items-start gap-2">
                          <Link
                            href={`/product/${product.slug}`}
                            onClick={closeCart}
                            className="text-sm font-medium text-slate-800 hover:text-primary-600 transition-colors line-clamp-2"
                          >
                            {product.title}
                          </Link>
                          <button
                            onClick={() => removeProduct(product)}
                            className="rounded-md p-1 text-slate-300 transition-[background-color,color,transform] duration-150 ease-[var(--ease-out-emil)] hover:bg-red-50 hover:text-red-500 active:scale-95"
                            aria-label="Eliminar producto"
                          >
                            <IoTrashOutline size={18} />
                          </button>
                        </div>

                        <p className="text-[11px] text-slate-400 font-medium uppercase tracking-wider mt-1">
                          {product.variantOptions
                            ? Object.entries(product.variantOptions)
                                .map(([key, value]) => `${key}: ${value}`)
                                .join(" | ")
                            : "Estándar"}
                        </p>
                      </div>

                      <div className="flex items-center justify-between mt-3">
                        <QuantitySelector
                          quantity={product.quantity}
                          onQuantityChanged={(quantity) =>
                            updateProductQuantity(product, quantity)
                          }
                        />
                        <div className="flex flex-col items-end">
                          {product.discount && product.originalPrice ? (
                            <div className="flex flex-col items-end leading-tight">
                              <span className="text-[10px] text-slate-400 line-through decoration-slate-300">
                                {currencyFormat(
                                  product.originalPrice * product.quantity,
                                )}
                              </span>
                              <div className="flex items-center gap-1.5">
                                <span className="bg-red-50 text-red-600 text-[8px] font-black px-1 py-0.5 rounded border border-red-100 uppercase">
                                  -{product.discount}%
                                </span>
                                <span className="font-black text-slate-900">
                                  {currencyFormat(
                                    product.price * product.quantity,
                                  )}
                                </span>
                              </div>
                              <BolivarReference
                                amountUsd={product.price * product.quantity}
                                quote={quote}
                                className="text-[10px]"
                              />
                            </div>
                          ) : (
                            <>
                              <span className="font-black text-slate-900">
                                {currencyFormat(
                                  product.price * product.quantity,
                                )}
                              </span>
                              <BolivarReference
                                amountUsd={product.price * product.quantity}
                                quote={quote}
                                className="text-[10px]"
                              />
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Recommendations Placeholder (New component) */}
              <CartRecommendations enabled={isCartOpen} />
            </div>
          )}
        </div>

        {/* Footer */}
        {cart.length > 0 && (
          <div className="p-6 border-t border-slate-100 bg-white space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between items-center text-slate-500 text-sm">
                <span>Subtotal</span>
                <span className="font-bold text-slate-800">
                  {currencyFormat(subTotal)}
                </span>
              </div>
              <div className="flex justify-end">
                <BolivarReference amountUsd={subTotal} quote={quote} />
              </div>
              {totalSavings > 0 && (
                <div className="flex justify-between items-center text-green-600 text-sm animate-fade-in">
                  <span className="font-medium">Tus ahorros</span>
                  <span className="font-bold">
                    -{currencyFormat(totalSavings)}
                  </span>
                </div>
              )}
              <div className="flex justify-between items-center text-slate-900 pt-1">
                <span className="text-base font-bold uppercase tracking-tight">
                  Total estimado
                </span>
                <span className="text-2xl font-black text-primary-600">
                  {currencyFormat(total)}
                </span>
              </div>
              <div className="flex justify-end">
                <BolivarReference
                  amountUsd={total}
                  quote={quote}
                  showRate
                  className="text-xs"
                />
              </div>
            </div>

            {/* Tiempo estimado de entrega */}
            <div className="flex items-center gap-2 py-2 px-3 bg-emerald-50 border border-emerald-100 rounded-md">
              <span className="flex h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <p className="text-[10px] font-black text-emerald-800 uppercase tracking-widest">
                Entrega estimada: <span className="text-emerald-900">Máximo 24 horas</span>
              </p>
            </div>

            <div className="pt-2">
              <button
                onClick={onCheckoutClick}
                className="w-full bg-slate-900 text-white btn-premium group"
              >
                <span>PAGO SEGURO</span>
                <svg
                  className="transition-transform duration-150 ease-[var(--ease-out-emil)] group-hover:translate-x-1"
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
              </button>

              <p className="text-[10px] text-slate-400 text-center mt-4 uppercase tracking-widest font-bold">
                Impuestos y envío calculados al finalizar
              </p>

              <IconsPaymentMethods />
            </div>
          </div>
        )}
      </aside>
    </>
  );
};
