"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import Link from "next/link";
import clsx from "clsx";
import type { ComponentType, CSSProperties } from "react";
import {
  FUNDING,
  PayPalButtons,
  usePayPalScriptReducer,
} from "@paypal/react-paypal-js";
import type {
  CreateOrderActions,
  CreateOrderData,
  FUNDING_SOURCE,
  OnApproveActions,
  OnApproveData,
} from "@paypal/paypal-js";
import {
  IoBagHandleOutline,
  IoCardOutline,
  IoCheckmarkCircleOutline,
  IoLogoPaypal,
  IoLogoWhatsapp,
  IoPhonePortraitOutline,
  IoPricetagOutline,
  IoQrCodeOutline,
  IoShieldCheckmarkOutline,
} from "react-icons/io5";

import {
  checkBinancePayIntentStatus,
  chargeC2PPayment,
  createBinancePayIntent,
  createPaidPayPalOrder,
  getCheckoutPricing,
  placeOrder,
} from "@/actions";
import { BolivarReference, WhatsAppButton } from "@/components";
import type {
  Address,
  CheckoutPricingSummary,
  ExchangeRateQuote,
} from "@/interfaces";
import { useExchangeRate } from "@/hooks/useExchangeRate";
import { useAddressStore, useCartStore } from "@/store";
import {
  buildWhatsAppCartUrl,
  currencyFormat,
  roundCurrency,
  usdToBolivares,
} from "@/utils";

import { EditCartButton } from "./EditCartButton";
import { ProductsInCart } from "./ProductsInCart";
import { C2PPaymentPanel } from "./C2PPaymentPanel";

interface Props {
  dbAddress?: Address | null;
  whatsappPhone: string;
}

type PaymentMethod = "CARD" | "PAYPAL" | "BINANCE_PAY" | "C2P" | "WHATSAPP";

interface BinancePayIntentView {
  id: string;
  merchantTradeNo: string;
  amount: number;
  currency: string;
  checkoutUrl: string | null;
  universalUrl: string | null;
  qrcodeLink: string | null;
  status: string;
}

const emptyVariantOptions = {};

// Providers.tsx sólo monta el PayPalScriptProvider si hay client-id. Sin él,
// cualquier hook o componente de @paypal/react-paypal-js revienta por falta de
// contexto, así que los métodos que dependen de PayPal no se ofrecen.
const isPayPalConfigured = Boolean(process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID);

const paypalPaymentMethods: PaymentMethod[] = ["CARD", "PAYPAL"];

const paymentOptions: Array<{
  id: PaymentMethod;
  title: string;
  description: string;
  icon: ComponentType<{ className?: string }>;
  colorClass?: string;
}> = [
  {
    id: "CARD",
    title: "Tarjeta de débito o crédito",
    description: "Paga el total en USD de forma segura.",
    icon: IoCardOutline,
    colorClass: "text-blue-600",
  },
  {
    id: "PAYPAL",
    title: "PayPal",
    description: "Usa tu cuenta o saldo PayPal.",
    icon: IoLogoPaypal,
    colorClass: "text-sky-600",
  },
  // {
  //   id: "BINANCE_PAY",
  //   title: "Binance Pay USDT",
  //   description: "Paga exacto en USDT con QR o enlace.",
  //   icon: IoQrCodeOutline,
  //   colorClass: "text-amber-500",
  // },
  // {
  //   id: "C2P",
  //   title: "Pago Móvil C2P",
  //   description: "Paga el total en bolívares de forma segura.",
  //   icon: IoPhonePortraitOutline,
  //   colorClass: "text-emerald-600",
  // },
  {
    id: "WHATSAPP",
    title: "Coordinar por WhatsApp",
    description: "Creamos la orden pendiente y coordinamos el pago.",
    icon: IoLogoWhatsapp,
    colorClass: "text-emerald-500",
  },
];

const availablePaymentOptions = paymentOptions.filter(
  (option) => isPayPalConfigured || !paypalPaymentMethods.includes(option.id),
);

const defaultPaymentMethod: PaymentMethod =
  availablePaymentOptions[0]?.id ?? "WHATSAPP";

export const PlaceOrder = ({ dbAddress, whatsappPhone }: Props) => {
  const exchangeState = useExchangeRate();
  const quote = exchangeState?.quote ?? null;
  const [loaded, setLoaded] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [couponError, setCouponError] = useState("");
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [isCreatingBinanceIntent, setIsCreatingBinanceIntent] = useState(false);
  const [isProcessingC2P, setIsProcessingC2P] = useState(false);
  const [isAddressConfirmed, setIsAddressConfirmed] = useState(false);
  const [selectedMethod, setSelectedMethod] =
    useState<PaymentMethod>(defaultPaymentMethod);
  const [binanceIntent, setBinanceIntent] =
    useState<BinancePayIntentView | null>(null);
  const [couponInput, setCouponInput] = useState("");
  const [appliedCouponCode, setAppliedCouponCode] = useState<string | null>(
    null,
  );
  const [pricingSummary, setPricingSummary] =
    useState<CheckoutPricingSummary | null>(null);
  const [redirectState, setRedirectState] = useState({
    isVisible: false,
    title: "",
    message: "",
  });
  const [isPricingPending, startPricingTransition] = useTransition();

  const address = useAddressStore((state) => state.address);
  const setAddress = useAddressStore((state) => state.setAddress);
  const fallbackSummary = useCartStore((state) =>
    state.getSummaryInformation(),
  );
  const cart = useCartStore((state) => state.cart);
  const clearCart = useCartStore((state) => state.clearCart);

  const checkoutItems = useMemo(
    () =>
      cart.map((product) => ({
        productId: product.id,
        quantity: product.quantity,
        variantOptions: product.variantOptions ?? emptyVariantOptions,
      })),
    [cart],
  );

  const summary =
    pricingSummary ??
    ({
      itemsInOrder: fallbackSummary.itemsInCart,
      subTotal: fallbackSummary.subTotal,
      couponEligibleSubtotal: 0,
      couponDiscountAmount: 0,
      discountedSubtotal: fallbackSummary.subTotal,
      tax: fallbackSummary.tax,
      total: fallbackSummary.total,
      appliedCoupon: null,
      lines: [],
      productDiscountSavings: fallbackSummary.totalSavings,
    } satisfies CheckoutPricingSummary);
  const roundedTotal = roundCurrency(summary.total);
  const totalBs = quote ? usdToBolivares(summary.total, quote.rate) : null;
  const hasCartItems = cart.length > 0 && summary.itemsInOrder > 0;

  useEffect(() => {
    if (dbAddress && !address.firstName) {
      setAddress(dbAddress);
    }
    setLoaded(true);
  }, [address.firstName, dbAddress, setAddress]);

  useEffect(() => {
    if (!loaded || checkoutItems.length === 0) return;

    startPricingTransition(async () => {
      const response = await getCheckoutPricing(
        checkoutItems,
        appliedCouponCode,
      );

      if (!response.ok) {
        if (response.summary) setPricingSummary(response.summary);
        if (appliedCouponCode) {
          setAppliedCouponCode(null);
          setCouponInput("");
          setCouponError(response.message ?? "No se pudo validar el cupón");
        }
        return;
      }

      if (!response.summary) {
        setErrorMessage("No se pudo sincronizar el resumen del checkout");
        return;
      }

      setPricingSummary(response.summary);
      setErrorMessage("");

      if (response.summary.appliedCoupon) {
        setAppliedCouponCode(response.summary.appliedCoupon.code);
        setCouponInput(response.summary.appliedCoupon.code);
      }
    });
  }, [appliedCouponCode, checkoutItems, loaded]);

  useEffect(() => {
    if (!binanceIntent || selectedMethod !== "BINANCE_PAY") return;

    const interval = window.setInterval(async () => {
      const response = await checkBinancePayIntentStatus(binanceIntent.id);

      if (response.ok && response.orderId) {
        setRedirectState({
          isVisible: true,
          title: "Pago Binance confirmado",
          message: "Estamos llevandote al detalle de tu orden.",
        });
        clearCart();
        redirectToOrder(response.orderId);
      }
    }, 4000);

    return () => window.clearInterval(interval);
  }, [binanceIntent, clearCart, selectedMethod]);

  useEffect(() => {
    if (!errorMessage) return;

    const timeoutId = window.setTimeout(() => {
      setErrorMessage("");
    }, 30000);

    return () => window.clearTimeout(timeoutId);
  }, [errorMessage]);

  const refreshPricing = (couponCode: string | null) => {
    startPricingTransition(async () => {
      const response = await getCheckoutPricing(checkoutItems, couponCode);

      if (!response.ok) {
        if (response.summary) setPricingSummary(response.summary);
        setAppliedCouponCode(null);
        setCouponError(response.message ?? "No se pudo validar el cupón");
        return;
      }

      if (!response.summary) {
        setErrorMessage("No se pudo sincronizar el resumen del checkout");
        return;
      }

      setPricingSummary(response.summary);
      setAppliedCouponCode(response.summary.appliedCoupon?.code ?? null);
      setErrorMessage("");
      setCouponError("");

      if (response.summary.appliedCoupon?.code) {
        setCouponInput(response.summary.appliedCoupon.code);
      }
    });
  };

  const onApplyCoupon = () => {
    const normalizedCode = couponInput.trim().toUpperCase();

    if (!normalizedCode) {
      setCouponError("Ingresa un código de descuento");
      return;
    }

    setCouponInput(normalizedCode);
    setCouponError("");
    refreshPricing(normalizedCode);
  };

  const onRemoveCoupon = () => {
    setCouponInput("");
    setAppliedCouponCode(null);
    setCouponError("");
    refreshPricing(null);
  };

  const onCreatePayPalOrder = async (
    data: CreateOrderData,
    actions: CreateOrderActions,
  ): Promise<string> => {
    if (!pricingSummary) {
      throw new Error("El resumen del checkout aún no está listo");
    }

    return actions.order.create({
      intent: "CAPTURE",
      purchase_units: [
        {
          description: "Compra en tienda",
          amount: {
            currency_code: "USD",
            value: roundedTotal.toFixed(2),
          },
        },
      ],
    });
  };

  const onApprovePayPalOrder = async (
    data: OnApproveData,
    _actions: OnApproveActions,
  ) => {
    setErrorMessage("");
    setRedirectState({
      isVisible: true,
      title: "Confirmando tu pago",
      message: "Estamos verificando la transacción segura con PayPal.",
    });

    try {
      const paypalTransactionId = data.orderID;

      if (!paypalTransactionId) {
        setRedirectState({ isVisible: false, title: "", message: "" });
        setErrorMessage("No se pudo confirmar la transacción de PayPal");
        return;
      }

      const response = await createPaidPayPalOrder(
        paypalTransactionId,
        checkoutItems,
        address,
        selectedMethod === "CARD" ? "CARD" : "PAYPAL",
        appliedCouponCode,
      );

      if (!response.ok || !response.orderId) {
        setRedirectState({ isVisible: false, title: "", message: "" });
        setErrorMessage(response.message ?? "No se pudo registrar la orden");
        return;
      }

      setRedirectState({
        isVisible: true,
        title: "Compra confirmada",
        message: "Estamos llevandote al detalle de tu orden.",
      });

      clearCart();
      redirectToOrder(response.orderId);
    } catch (error) {
      setRedirectState({ isVisible: false, title: "", message: "" });
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "No se pudo finalizar la confirmación del pago",
      );
    }
  };

  const onManualOrder = async () => {
    setIsPlacingOrder(true);
    setErrorMessage("");
    setRedirectState({
      isVisible: true,
      title: "Creando tu orden",
      message: "Estamos guardando tu pedido para coordinar el pago.",
    });

    const response = await placeOrder(
      checkoutItems,
      address,
      appliedCouponCode,
    );

    if (!response.ok || !response.order?.id) {
      setIsPlacingOrder(false);
      setRedirectState({ isVisible: false, title: "", message: "" });
      setErrorMessage(response.message ?? "No se pudo crear la orden");
      return;
    }

    setRedirectState({
      isVisible: true,
      title: "Orden creada",
      message: "Estamos llevandote al detalle de tu orden.",
    });

    clearCart();
    redirectToOrder(response.order.id);
  };

  const onCreateBinanceIntent = async () => {
    setIsCreatingBinanceIntent(true);
    setErrorMessage("");
    setBinanceIntent(null);

    const response = await createBinancePayIntent(
      checkoutItems,
      address,
      appliedCouponCode,
    );

    setIsCreatingBinanceIntent(false);

    if (!response.ok || !response.intent) {
      setErrorMessage(
        response.message ?? "No se pudo crear el pago Binance Pay",
      );
      return;
    }

    setBinanceIntent(response.intent);
  };

  const onChargeC2P = async (form: {
    bankCode: string;
    phone: string;
    documentType: "V" | "E" | "J" | "P";
    documentId: string;
    otp: string;
  }) => {
    if (!quote) {
      setErrorMessage("No hay tasa Bs disponible para Pago Móvil C2P");
      return;
    }

    setIsProcessingC2P(true);
    setErrorMessage("");
    setRedirectState({
      isVisible: true,
      title: "Procesando Pago Móvil C2P",
      message: "Estamos validando la clave de pago con el banco.",
    });

    const response = await chargeC2PPayment(
      checkoutItems,
      address,
      appliedCouponCode,
      form,
      quote,
    );

    if (!response.ok || !response.orderId) {
      setIsProcessingC2P(false);
      setRedirectState({ isVisible: false, title: "", message: "" });
      setErrorMessage(response.message ?? "Pago Móvil C2P no fue aprobado");
      return;
    }

    setRedirectState({
      isVisible: true,
      title: "Pago Móvil confirmado",
      message: "Estamos llevandote al detalle de tu orden.",
    });

    clearCart();
    redirectToOrder(response.orderId);
  };

  const whatsappCartUrl = loaded
    ? buildWhatsAppCartUrl({
        phone: whatsappPhone,
        items: cart.map((item) => ({
          title: item.title,
          quantity: item.quantity,
          price: item.price,
          variantOptions: item.variantOptions,
        })),
        subtotal: summary.discountedSubtotal,
        subtotalBs: quote
          ? usdToBolivares(summary.discountedSubtotal, quote.rate)
          : undefined,
        total: summary.total,
        totalBs: quote ? usdToBolivares(summary.total, quote.rate) : undefined,
        exchangeRateSource: quote?.label,
        address: address.firstName ? address : undefined,
      })
    : "#";

  if (!loaded) return <p>Cargando...</p>;

  return (
    <>
      <CheckoutRedirectOverlay
        isVisible={redirectState.isVisible}
        title={redirectState.title}
        message={redirectState.message}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,680px)_minmax(420px,1fr)] xl:grid-cols-[minmax(0,720px)_minmax(460px,1fr)]">
        <section className="order-2 space-y-5 lg:order-1">
          <div className="motion-reveal rounded-md border border-slate-100 bg-white p-4 shadow-premium sm:p-6">
            <SectionHeading
              title={
                address.shippingMethod === "PICKUP"
                  ? "Datos de retiro"
                  : "Dirección de entrega"
              }
              action={
                <Link
                  href="/checkout/address"
                  className="text-sm font-bold text-primary-600 hover:text-primary-700 hover:underline"
                >
                  Editar
                </Link>
              }
            />

            <div className="mt-4 rounded-md border border-slate-100 bg-slate-50 p-4">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-lg font-black text-slate-900">
                    {address.firstName} {address.lastName}
                  </p>
                  <p className="mt-1 text-sm font-bold text-primary-600">
                    {address.phone}
                  </p>
                </div>
                <span className="w-fit rounded-md bg-primary-100 px-2 py-1 text-xs font-black text-primary-700">
                  {address.shippingMethod === "PICKUP"
                    ? "Retiro en tienda"
                    : address.shippingMethod === "MRW_OFFICE"
                      ? "Agencia MRW"
                      : "Delivery"}
                </span>
              </div>

              {address.shippingMethod !== "PICKUP" ? (
                <div className="mt-3 space-y-1 text-sm font-medium text-slate-600">
                  <p>{address.address}</p>
                  {address.address2 && <p>{address.address2}</p>}
                  {address.shippingMethod === "MRW_OFFICE" &&
                    address.mrwOffice && (
                      <p>Sucursal MRW: {address.mrwOffice}</p>
                    )}
                  <p>{address.postalCode}</p>
                  <p>
                    {address.city}, {address.country}
                  </p>
                  {address.lat && address.lng && (
                    <a
                      href={`https://www.google.com/maps?q=${address.lat},${address.lng}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex text-xs font-black text-emerald-600 hover:underline"
                    >
                      Ver ubicación exacta
                    </a>
                  )}
                </div>
              ) : (
                <p className="mt-3 text-sm font-bold text-slate-600">
                  Recoger en: Calle 24 entre Av. 28 y 30, San Felipe, Edo.
                  Yaracuy
                </p>
              )}
            </div>
          </div>

          <div
            className="motion-reveal rounded-md border border-slate-100 bg-white p-4 shadow-premium sm:p-6"
            style={{ "--motion-delay": "45ms" } as CSSProperties}
          >
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary-50 text-primary-700">
                <IoShieldCheckmarkOutline className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-black text-slate-900">
                  Métodos de pago
                </h2>
                <p className="text-sm text-slate-500">
                  La orden se crea cuando el pago queda aprobado.
                </p>
              </div>
            </div>

            <div className="grid gap-3">
              {availablePaymentOptions.map((option, index) => {
                const Icon = option.icon;
                const isSelected = selectedMethod === option.id;

                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => {
                      setSelectedMethod(option.id);
                      setErrorMessage("");
                    }}
                    disabled={isPlacingOrder}
                    className={clsx(
                      "motion-list-item flex w-full items-center gap-4 rounded-md border p-4 text-left transition-[background-color,border-color,box-shadow,transform,opacity] duration-150 ease-[var(--ease-out-emil)] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60",
                      isSelected
                        ? "border-primary-300 bg-primary-50/70 shadow-sm"
                        : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50",
                    )}
                    style={
                      {
                        "--motion-delay": `${index * 35}ms`,
                      } as CSSProperties
                    }
                  >
                    <span
                      className={clsx(
                        "flex h-11 w-11 shrink-0 items-center justify-center rounded-md border transition-colors",
                        isSelected
                          ? "border-primary-200 bg-white shadow-sm"
                          : "border-slate-200 bg-slate-50",
                        option.colorClass ||
                          (isSelected ? "text-primary-700" : "text-slate-500"),
                      )}
                    >
                      {option.id === "BINANCE_PAY" ? (
                        <svg
                          version="1.1"
                          id="binance"
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-5 w-5"
                          viewBox="0 0 126.611 126.611"
                        >
                          <polygon
                            fill="#F3BA2F"
                            points="38.171,53.203 62.759,28.616 87.36,53.216 101.667,38.909 62.759,0 23.864,38.896 "
                          />
                          <rect
                            x="3.644"
                            y="53.188"
                            transform="matrix(0.7071 0.7071 -0.7071 0.7071 48.7933 8.8106)"
                            fill="#F3BA2F"
                            width="20.233"
                            height="20.234"
                          />
                          <polygon
                            fill="#F3BA2F"
                            points="38.171,73.408 62.759,97.995 87.359,73.396 101.674,87.695 101.667,87.703 62.759,126.611   23.863,87.716 23.843,87.696 "
                          />
                          <rect
                            x="101.64"
                            y="53.189"
                            transform="matrix(-0.7071 0.7071 -0.7071 -0.7071 235.5457 29.0503)"
                            fill="#F3BA2F"
                            width="20.234"
                            height="20.233"
                          />
                          <polygon
                            fill="#F3BA2F"
                            points="77.271,63.298 77.277,63.298 62.759,48.78 52.03,59.509 52.029,59.509 50.797,60.742 48.254,63.285   48.254,63.285 48.234,63.305 48.254,63.326 62.759,77.831 77.277,63.313 77.284,63.305 "
                          />
                        </svg>
                      ) : (
                        <Icon className="h-5 w-5" />
                      )}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-black text-slate-900">
                        {option.title}
                      </span>
                      <span className="mt-1 block text-sm text-slate-500">
                        {option.description}
                      </span>
                    </span>
                    {isSelected && (
                      <IoCheckmarkCircleOutline className="h-6 w-6 shrink-0 text-primary-600" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div
            className={clsx(
              "motion-reveal rounded-md border p-4 shadow-premium transition-[background-color,border-color,opacity] duration-180 ease-[var(--ease-out-emil)] sm:p-6",
              hasCartItems
                ? "border-slate-100 bg-white"
                : "border-slate-200 bg-slate-50 opacity-80",
            )}
          >
            <h3 className="mb-4 text-base font-black text-slate-900">
              Finalizar pago
            </h3>

            <label className="motion-pressable mb-4 flex cursor-pointer items-start gap-3 rounded-md border border-slate-200 bg-slate-50 p-3 hover:bg-slate-100">
              <input
                type="checkbox"
                className="mt-0.5 h-5 w-5 cursor-pointer rounded border-slate-300 text-primary-600 focus:ring-primary-500"
                checked={isAddressConfirmed}
                onChange={(event) =>
                  setIsAddressConfirmed(event.target.checked)
                }
                disabled={!hasCartItems}
              />
              <span className="text-sm font-semibold leading-tight text-slate-700">
                Confirmo que mis datos de entrega/retiro y número de contacto
                son correctos.
              </span>
            </label>

            {!hasCartItems && (
              <div className="rounded-md border border-slate-200 bg-slate-50 p-4 text-sm font-semibold text-slate-500">
                Agrega productos al carrito para habilitar los métodos de pago.
              </div>
            )}

            {isPayPalConfigured && hasCartItems && selectedMethod === "CARD" && (
              <PayPalPaymentButtons
                fundingSource={FUNDING.CARD}
                disabled={
                  isPlacingOrder ||
                  isPricingPending ||
                  !pricingSummary ||
                  !isAddressConfirmed
                }
                createOrder={onCreatePayPalOrder}
                onApprove={onApprovePayPalOrder}
                forceReRender={[roundedTotal, selectedMethod]}
              />
            )}

            {isPayPalConfigured &&
              hasCartItems &&
              selectedMethod === "PAYPAL" && (
                <PayPalPaymentButtons
                  fundingSource={FUNDING.PAYPAL}
                  disabled={
                    isPlacingOrder ||
                    isPricingPending ||
                    !pricingSummary ||
                    !isAddressConfirmed
                  }
                  createOrder={onCreatePayPalOrder}
                  onApprove={onApprovePayPalOrder}
                  forceReRender={[roundedTotal, selectedMethod]}
                />
              )}

            {hasCartItems && selectedMethod === "BINANCE_PAY" && (
              <BinancePayPanel
                intent={binanceIntent}
                isCreating={isCreatingBinanceIntent}
                isDisabled={
                  isPlacingOrder || !isAddressConfirmed || isPricingPending
                }
                onCreateIntent={onCreateBinanceIntent}
              />
            )}

            {hasCartItems && selectedMethod === "C2P" && (
              <C2PPaymentPanel
                amountBs={totalBs}
                isSubmitting={isProcessingC2P}
                isDisabled={
                  isPlacingOrder ||
                  !isAddressConfirmed ||
                  isPricingPending ||
                  !pricingSummary ||
                  !quote
                }
                onSubmit={onChargeC2P}
              />
            )}

            {hasCartItems && selectedMethod === "WHATSAPP" && (
              <div className="space-y-3">
                <WhatsAppButton
                  href={whatsappCartUrl}
                  label="Consultar por"
                  size="md"
                  className={clsx(
                    "w-full py-3.5",
                    (!isAddressConfirmed || isPlacingOrder) &&
                      "pointer-events-none opacity-50 grayscale",
                  )}
                />
              </div>
            )}

            {errorMessage && (
              <div className="animate-shake mt-4 rounded-md border border-red-100 bg-red-50 p-3 text-xs font-bold text-red-600">
                {errorMessage}
              </div>
            )}

            <p className="mt-4 text-xs leading-5 text-slate-400">
              Al finalizar el pago, aceptas nuestros términos, política de
              privacidad y confirmas que los datos de la orden son correctos.
            </p>
          </div>
        </section>

        <aside className="order-1 space-y-5 lg:sticky lg:top-24 lg:order-2 lg:h-fit">
          <div
            className="motion-reveal rounded-md border border-slate-100 bg-white p-4 shadow-premium sm:p-6"
            style={{ "--motion-delay": "75ms" } as CSSProperties}
          >
            <div className="mb-4 flex items-center gap-3">
              <div className="rounded-md bg-primary-50 p-2 text-primary-700">
                <IoPricetagOutline className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-black text-slate-900">
                  Código de descuento
                </h2>
                <p className="text-sm text-slate-500">
                  Solo puedes usar un cupón por compra.
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                type="text"
                value={couponInput}
                onChange={(event) =>
                  setCouponInput(
                    event.currentTarget.value
                      .toUpperCase()
                      .replace(/[^A-Z0-9]/g, ""),
                  )
                }
                placeholder="CUPON"
                className="min-w-0 flex-1 rounded-md border border-slate-200 bg-slate-50 px-4 py-3 font-mono text-sm font-black uppercase tracking-[0.18em] text-slate-900 outline-none transition-[background-color,border-color,box-shadow] duration-150 ease-[var(--ease-out-emil)] focus:border-primary-400 focus:bg-white focus:ring-4 focus:ring-primary-50"
              />
              <button
                type="button"
                onClick={onApplyCoupon}
                disabled={isPricingPending || isPlacingOrder}
                className="motion-pressable rounded-md bg-slate-900 px-5 py-3 text-sm font-black text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isPricingPending ? "Validando..." : "Aplicar"}
              </button>
            </div>

            {couponError && (
              <div className="animate-shake mt-4 rounded-md border border-red-100 bg-red-50 p-3 text-xs font-bold text-red-600">
                {couponError}
              </div>
            )}

            {summary.appliedCoupon && (
              <div className="animate-scale-in mt-4 flex flex-col gap-3 rounded-md border border-emerald-200 bg-emerald-50 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-mono text-sm font-black uppercase tracking-[0.18em] text-emerald-800">
                    {summary.appliedCoupon.code}
                  </p>
                  <p className="text-sm font-semibold text-emerald-700">
                    Ahorro: {currencyFormat(summary.couponDiscountAmount)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onRemoveCoupon}
                  disabled={isPricingPending}
                  className="rounded-md border border-emerald-200 bg-white px-3 py-2 text-xs font-black uppercase tracking-[0.16em] text-emerald-700 transition-colors hover:bg-emerald-100 disabled:opacity-60"
                >
                  Quitar
                </button>
              </div>
            )}
          </div>

          <div
            className="motion-reveal rounded-md border border-slate-100 bg-white p-4 shadow-premium sm:p-6"
            style={{ "--motion-delay": "110ms" } as CSSProperties}
          >
            <div className="mb-5 flex items-end justify-end gap-4">
              <EditCartButton />
            </div>

            {!hasCartItems ? (
              <EmptyCartSummary />
            ) : (
              <>
                <div className="mb-5 rounded-md border border-slate-100 bg-slate-50/70 px-3 py-4 sm:px-4">
                  <ProductsInCart />
                </div>

                <div className="mt-4 space-y-3">
                  <SummaryRow
                    label="Artículos"
                    value={
                      summary.itemsInOrder === 1
                        ? "1 unidad"
                        : `${summary.itemsInOrder} unidades`
                    }
                  />
                  <SummaryRow
                    label="Subtotal"
                    value={currencyFormat(summary.subTotal)}
                    amountUsd={summary.subTotal}
                    quote={quote}
                  />
                  {summary.productDiscountSavings > 0 && (
                    <SummaryRow
                      label="Ahorro por oferta"
                      value={`-${currencyFormat(summary.productDiscountSavings)}`}
                      amountUsd={summary.productDiscountSavings}
                      prefixBs="-"
                      quote={quote}
                      accent="text-emerald-700"
                    />
                  )}
                  {summary.couponDiscountAmount > 0 && (
                    <SummaryRow
                    label={`Cupón ${summary.appliedCoupon?.code ?? ""}`}
                      value={`-${currencyFormat(summary.couponDiscountAmount)}`}
                      amountUsd={summary.couponDiscountAmount}
                      prefixBs="-"
                      quote={quote}
                      accent="text-emerald-700"
                    />
                  )}
                  <SummaryRow
                    label="Base imponible"
                    value={currencyFormat(summary.discountedSubtotal)}
                    amountUsd={summary.discountedSubtotal}
                    quote={quote}
                  />
                  <SummaryRow
                    label="Impuestos (15%)"
                    value={currencyFormat(summary.tax)}
                    amountUsd={summary.tax}
                    quote={quote}
                  />

                  <div className="border-t border-slate-100 pt-4">
                    <div className="flex items-start justify-between gap-4">
                      <span className="text-base font-black text-slate-900">
                        Total
                      </span>
                      <span className="text-right text-2xl font-black text-primary-600">
                        {currencyFormat(summary.total)}
                        <BolivarReference
                          amountUsd={summary.total}
                          quote={quote}
                          className="block text-sm text-right"
                          showRate
                        />
                      </span>
                    </div>
                  </div>
                </div>
              </>
            )}

            {isPricingPending && (
              <p className="mt-4 text-xs font-black uppercase tracking-[0.14em] text-slate-400">
                Sincronizando precio real del checkout...
              </p>
            )}
          </div>
        </aside>
      </div>
    </>
  );
};

const SectionHeading = ({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}) => (
  <div className="flex items-start justify-between gap-4">
    <div>
      <h2 className="text-lg font-black text-slate-900">{title}</h2>
      {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
    </div>
    {action}
  </div>
);

const SummaryRow = ({
  label,
  value,
  amountUsd,
  quote,
  prefixBs,
  accent = "text-slate-900",
}: {
  label: string;
  value: string;
  amountUsd?: number;
  quote?: ExchangeRateQuote | null;
  prefixBs?: string;
  accent?: string;
}) => (
  <div className="flex items-center justify-between gap-4 text-sm">
    <span className="text-slate-500">{label}</span>
    <span className={clsx("text-right font-bold", accent)}>
      {value}
      {typeof amountUsd === "number" && (
        <BolivarReference
          amountUsd={amountUsd}
          quote={quote}
          prefix={prefixBs}
          className="block text-xs text-right"
        />
      )}
    </span>
  </div>
);

const EmptyCartSummary = () => (
  <div className="rounded-md border border-dashed border-slate-200 bg-slate-50 px-4 py-8 text-center">
    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white text-slate-400 shadow-sm">
      <IoBagHandleOutline className="h-7 w-7" />
    </div>
    <h3 className="mt-4 text-base font-black text-slate-900">
      Tu carrito está vacío
    </h3>
    <p className="mx-auto mt-2 max-w-xs text-sm leading-6 text-slate-500">
      Agrega algunos productos para ver el resumen de compra, aplicar cupones y
      elegir un método de pago.
    </p>
    <Link
      href="/"
      className="motion-pressable mt-5 inline-flex items-center justify-center rounded-md bg-slate-900 px-5 py-3 text-sm font-black text-white hover:bg-slate-800"
    >
      Ir a inicio
    </Link>
  </div>
);

const BinancePayPanel = ({
  intent,
  isCreating,
  isDisabled,
  onCreateIntent,
}: {
  intent: BinancePayIntentView | null;
  isCreating: boolean;
  isDisabled: boolean;
  onCreateIntent: () => void;
}) => (
  <div className="space-y-4">
    {!intent && (
      <button
        type="button"
        onClick={onCreateIntent}
        disabled={isCreating || isDisabled}
        className="motion-card group relative flex w-full items-center justify-between overflow-hidden rounded-md border border-[#f0b90b] bg-[#fcd535] px-4 py-3.5 text-left shadow-[0_10px_24px_rgba(240,185,11,0.22)] hover:bg-[#f0b90b] hover:shadow-[0_14px_30px_rgba(240,185,11,0.30)] active:scale-[0.99] disabled:translate-y-0 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-200 disabled:shadow-none"
      >
        <span className="flex min-w-0 items-center gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-[#181a20] text-[#fcd535] shadow-sm transition-transform group-hover:scale-105 group-disabled:bg-slate-400 group-disabled:text-slate-100">
            {isCreating ? (
              <span className="h-5 w-5 animate-spin rounded-full border-2 border-[#fcd535]/40 border-t-[#fcd535]" />
            ) : (
              <BinanceMark className="h-6 w-6" />
            )}
          </span>
          <span className="min-w-0">
            <span className="block text-sm font-black text-[#181a20] group-disabled:text-slate-500">
              {isCreating ? "Creando pago Binance Pay" : "Finalizar con Binance Pay"}
            </span>
            <span className="mt-0.5 block text-xs font-bold text-[#3c2600]/80 group-disabled:text-slate-400">
              Pago exacto en USDT con QR o enlace seguro
            </span>
          </span>
        </span>
        <span className="ml-3 hidden shrink-0 rounded-md bg-[#181a20] px-3 py-2 text-xs font-black text-[#fcd535] shadow-sm group-disabled:bg-slate-300 group-disabled:text-slate-500 sm:inline-flex">
          USDT
        </span>
      </button>
    )}

    {intent && (
      <div className="animate-scale-in rounded-md border border-amber-200 bg-amber-50 p-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          {intent.qrcodeLink ? (
            <div className="mx-auto h-40 w-40 overflow-hidden rounded-md border border-amber-200 bg-white p-2 sm:mx-0">
              {/* Binance returns an external QR image URL that is not stable enough for next/image remote config. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={intent.qrcodeLink}
                alt="QR Binance Pay"
                className="h-full w-full object-contain"
              />
            </div>
          ) : (
            <div className="mx-auto flex h-40 w-40 items-center justify-center rounded-md border border-dashed border-amber-200 bg-white text-amber-600 sm:mx-0">
              <IoQrCodeOutline className="h-12 w-12" />
            </div>
          )}

          <div className="min-w-0 flex-1">
            <p className="text-sm font-black text-slate-900">
              {intent.amount.toFixed(2)} {intent.currency}
            </p>
            <p className="mt-1 text-sm leading-6 text-slate-600">
              Escanea el QR o abre Binance Pay. Confirmaremos el pago
              automáticamente cuando Binance lo marque como pagado.
            </p>
            <p className="mt-2 break-all font-mono text-[11px] font-bold text-slate-400">
              {intent.merchantTradeNo}
            </p>
          </div>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {intent.checkoutUrl && (
            <a
              href={intent.checkoutUrl}
              target="_blank"
              rel="noreferrer"
              className="motion-pressable inline-flex items-center justify-center gap-2 rounded-md bg-[#fcd535] px-4 py-3 text-sm font-black text-[#181a20] shadow-[0_8px_18px_rgba(240,185,11,0.22)] hover:bg-[#f0b90b]"
            >
              <BinanceMark className="h-4 w-4" />
              Abrir Binance Pay
            </a>
          )}
          {intent.universalUrl && (
            <a
              href={intent.universalUrl}
              target="_blank"
              rel="noreferrer"
              className="motion-pressable inline-flex items-center justify-center rounded-md border border-[#f0b90b]/40 bg-[#181a20] px-4 py-3 text-sm font-black text-[#fcd535] hover:bg-black"
            >
              Abrir en app
            </a>
          )}
        </div>

        <div className="mt-4 rounded-md border border-amber-200 bg-white/70 p-3 text-xs font-bold text-amber-800">
          Esperando confirmación de Binance Pay. Puedes mantener esta pantalla
          abierta; te redirigiremos a la orden cuando el pago se confirme.
        </div>
      </div>
    )}
  </div>
);

const BinanceMark = ({ className }: { className?: string }) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 126.611 126.611"
    className={className}
    fill="currentColor"
  >
    <polygon points="38.171,53.203 62.759,28.616 87.36,53.216 101.667,38.909 62.759,0 23.864,38.896" />
    <rect
      x="3.644"
      y="53.188"
      transform="matrix(0.7071 0.7071 -0.7071 0.7071 48.7933 8.8106)"
      width="20.233"
      height="20.234"
    />
    <polygon points="38.171,73.408 62.759,97.995 87.359,73.396 101.674,87.695 101.667,87.703 62.759,126.611 23.863,87.716 23.843,87.696" />
    <rect
      x="101.64"
      y="53.189"
      transform="matrix(-0.7071 0.7071 -0.7071 -0.7071 235.5457 29.0503)"
      width="20.234"
      height="20.233"
    />
    <polygon points="77.271,63.298 77.277,63.298 62.759,48.78 52.03,59.509 52.029,59.509 50.797,60.742 48.254,63.285 48.254,63.285 48.234,63.305 48.254,63.326 62.759,77.831 77.277,63.313 77.284,63.305" />
  </svg>
);

const CheckoutRedirectOverlay = ({
  isVisible,
  title,
  message,
}: {
  isVisible: boolean;
  title: string;
  message: string;
}) => {
  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex animate-fade-in items-center justify-center bg-slate-950/80 px-4 backdrop-blur-sm">
      <div className="animate-scale-in w-full max-w-sm rounded-md border border-white/10 bg-white p-6 text-center shadow-2xl">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-primary-50">
          <span className="h-10 w-10 animate-spin rounded-full border-4 border-primary-100 border-t-primary-600" />
        </div>
        <h2 className="text-xl font-black text-slate-900">{title}</h2>
        <p className="mt-2 text-sm leading-6 text-slate-500">{message}</p>
        <div className="mt-5 rounded-md border border-emerald-100 bg-emerald-50 p-3 text-xs font-bold text-emerald-700">
          No cierres esta ventana. Tu comprobante estará listo en segundos.
        </div>
      </div>
    </div>
  );
};

const redirectToOrder = (orderId: string) => {
  const orderUrl = `/orders/${orderId}`;

  window.location.href = orderUrl;
  window.setTimeout(() => {
    window.location.replace(orderUrl);
  }, 300);
};

interface PayPalPaymentButtonsProps {
  fundingSource: FUNDING_SOURCE;
  disabled: boolean;
  forceReRender: Array<string | number>;
  createOrder: (
    data: CreateOrderData,
    actions: CreateOrderActions,
  ) => Promise<string>;
  onApprove: (data: OnApproveData, actions: OnApproveActions) => Promise<void>;
}

// El hook vive acá y no en PlaceOrder: este componente sólo se monta cuando
// PayPal está configurado, así que el contexto del provider siempre existe.
const PayPalPaymentButtons = ({
  fundingSource,
  disabled,
  forceReRender,
  createOrder,
  onApprove,
}: PayPalPaymentButtonsProps) => {
  const [{ isPending }] = usePayPalScriptReducer();

  return (
    <PayPalButtons
      fundingSource={fundingSource}
      disabled={disabled || isPending}
      forceReRender={forceReRender}
      createOrder={createOrder}
      onApprove={onApprove}
      style={{
        layout: "vertical",
        shape: "rect",
        label: fundingSource === FUNDING.CARD ? "pay" : "paypal",
      }}
    />
  );
};
