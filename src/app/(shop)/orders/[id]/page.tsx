import { redirect } from "next/navigation";
import Image from "next/image";

import { getOrderById } from "@/actions/order/get-order-by-id";
import { getContactSettings } from "@/actions/contact/get-contact-settings";
import {
  bolivarFormat,
  currencyFormat,
  buildWhatsAppOrderSuccessUrl,
} from "@/utils";
import {
  OrderStatus,
  PayPalButton,
  Title,
  OrderTimeline,
  WhatsAppButton,
} from "@/components";
import { auth } from "@/auth";
import { OrderStatusUpdater } from "@/app/(shop)/admin/orders/[id]/ui/OrderStatusUpdater";
import { Suspense } from "react";
import { OrderDetailSkeleton } from "@/components/ui/skeletons/OrderDetailSkeleton";

interface Props {
  params: {
    id: string;
  };
}

export default function OrdersByIdPage({ params }: Props) {
  const { id } = params;

  return (
    <div className="flex justify-center items-center mb-72 px-10 sm:px-0">
      <div className="flex flex-col w-[1000px]">
        <Title title={`Orden #${id.split("-").at(-1)}`} />

        <Suspense fallback={<OrderDetailSkeleton />}>
          <OrderDetailContent id={id} />
        </Suspense>
      </div>
    </div>
  );
}

async function OrderDetailContent({ id }: { id: string }) {
  const session = await auth();
  const { ok, order } = await getOrderById(id);

  if (!ok) {
    redirect("/");
  }

  const settings = await getContactSettings();
  const whatsappPhone = settings.contactWhatsappPhone ?? "584122901679";
  const whatsappSuccessUrl = buildWhatsAppOrderSuccessUrl({
    phone: whatsappPhone,
    orderId: order!.id,
    total: order!.total,
    totalBs: order!.totalBs ?? undefined,
    exchangeRateSource: order!.exchangeRateSource ?? undefined,
    itemsCount: order!.itemsInOrder,
  });

  const address = order!.OrderAddress;

  return (
    <>
      <OrderTimeline status={order!.status} />

      {session?.user.role === "admin" && (
        <OrderStatusUpdater orderId={order!.id} currentStatus={order!.status} />
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-10">
        {/* Carrito */}
        <div className="flex flex-col mt-5">
          <OrderStatus isPaid={order?.isPaid ?? false} />

          {/* Items */}
          {order!.OrderItem.map((item) => (
            <div
              key={
                item.product.slug + "-" + JSON.stringify(item.variantOptions)
              }
              className="flex mb-5"
            >
              <Image
                src={`/products/${item.product.ProductImage[0].url}`}
                width={100}
                height={100}
                style={{
                  width: "100px",
                  height: "100px",
                }}
                alt={item.product.title}
                className="mr-5 rounded object-cover"
              />

              <div>
                <p>{item.product.title}</p>
                <p className="text-sm text-gray-600">
                  {item.variantOptions
                    ? Object.entries(item.variantOptions as object)
                        .map(([key, value]) => `${key}: ${value}`)
                        .join(", ")
                    : ""}
                </p>
                <p>
                  ${item.price} x {item.quantity}
                </p>
                <p className="font-bold">
                  Subtotal: {currencyFormat(item.price * item.quantity)}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Checkout - Resumen de orden */}
        <div className="bg-white rounded-md shadow-xl p-7">
          <h2 className="text-2xl mb-2">Dirección de entrega</h2>
          <div className="mb-10 p-4 bg-slate-50 rounded-md border border-slate-100 space-y-1">
            <p className="text-lg font-bold text-slate-800 flex items-center justify-between mb-2">
              <span>
                {address!.firstName} {address!.lastName}
              </span>
              <span className="text-xs font-bold px-2 py-1 bg-primary-100 text-primary-700 rounded-md">
                {address!.shippingMethod === "PICKUP"
                  ? "🛒 Retiro en Tienda"
                  : address!.shippingMethod === "MRW_OFFICE"
                    ? "🏢 Agencia MRW"
                    : "🏍️ Delivery"}
              </span>
            </p>

            {address!.shippingMethod !== "PICKUP" && (
              <div className="space-y-1">
                <p className="text-slate-600">{address!.address}</p>
                {address!.address2 && (
                  <p className="text-slate-600">{address!.address2}</p>
                )}
                {address!.shippingMethod === "MRW_OFFICE" &&
                  address!.mrwOffice && (
                    <p className="text-slate-600 font-medium bg-slate-100 px-2 py-1 rounded inline-block mt-1">
                      Sucursal MRW: {address!.mrwOffice}
                    </p>
                  )}
                <p className="text-slate-600">{address!.postalCode}</p>
                <p className="text-slate-600 font-medium">
                  {address!.city}, {address!.countryId}
                </p>
                {address!.lat && address!.lng && (
                  <a
                    href={`https://www.google.com/maps?q=${address!.lat},${address!.lng}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1.5 rounded-md hover:bg-emerald-100 transition-colors mt-2"
                  >
                    📍 Ver ubicación exacta
                  </a>
                )}
              </div>
            )}
            {address!.shippingMethod === "PICKUP" && (
              <p className="text-slate-600 font-bold mt-2">
                Recoger en: Calle 24 entre Av. 28 y 30, San Felipe, Edo. Yaracuy
              </p>
            )}
            <p className="text-primary-600 font-bold mt-2">
              📞 {address!.phone}
            </p>
          </div>

          {/* Divider */}
          <div className="w-full h-0.5 rounded bg-gray-200 mb-10" />

          <h2 className="text-2xl mb-2">Resumen de orden</h2>

          <div className="grid grid-cols-2">
            <span>No. Productos</span>
            <span className="text-right">
              {order?.itemsInOrder === 1
                ? "1 artículo"
                : `${order?.itemsInOrder} artículos`}
            </span>

            <span>Subtotal</span>
            <span className="text-right">
              {currencyFormat(order!.subTotal)}
              {order!.subTotalBs && (
                <span className="block text-xs font-bold text-emerald-700">
                  Ref. {bolivarFormat(order!.subTotalBs)}
                </span>
              )}
            </span>

            {order!.couponDiscountAmount > 0 && (
              <>
                <span>
                  Descuento cupón
                  {order!.couponCode ? ` (${order!.couponCode})` : ""}
                </span>
                <span className="text-right text-emerald-700">
                  -{currencyFormat(order!.couponDiscountAmount)}
                  {order!.couponDiscountAmountBs > 0 && (
                    <span className="block text-xs font-bold">
                      -Ref. {bolivarFormat(order!.couponDiscountAmountBs)}
                    </span>
                  )}
                </span>
              </>
            )}

            <span>Impuestos (15%)</span>
            <span className="text-right">
              {currencyFormat(order!.tax)}
              {order!.taxBs && (
                <span className="block text-xs font-bold text-emerald-700">
                  Ref. {bolivarFormat(order!.taxBs)}
                </span>
              )}
            </span>

            <span className="mt-5 text-2xl">Total:</span>
            <span className="mt-5 text-2xl text-right">
              {currencyFormat(order!.total)}
              {order!.totalBs && (
                <span className="block text-sm font-black text-emerald-700">
                  {bolivarFormat(order!.totalBs)}
                </span>
              )}
            </span>
          </div>
          {order!.exchangeRateValue && (
            <p className="mt-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Tasa usada: {order!.exchangeRateSource}{" "}
              {bolivarFormat(order!.exchangeRateValue)}
            </p>
          )}

          <div className="mt-4 rounded-md border border-slate-100 bg-slate-50 p-3 text-sm">
            <p className="font-bold text-slate-900">
              Método de pago: {getPaymentMethodLabel(order!.paymentMethod)}
            </p>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Estado: {getPaymentStatusLabel(order!.paymentStatus)}
            </p>
          </div>

          <div className="mt-5 mb-2 w-full space-y-4">
            {order?.isPaid ? (
              <OrderStatus isPaid={order?.isPaid ?? false} />
            ) : order?.paymentMethod === "WHATSAPP" ? (
              <div className="rounded-md border border-amber-100 bg-amber-50 p-4 text-sm font-bold text-amber-800">
                Pago pendiente por coordinacion manual.
              </div>
            ) : (
              <PayPalButton amount={order!.total} orderId={order!.id} />
            )}

            <div className="relative flex items-center gap-3">
              <div className="flex-1 h-px bg-slate-100" />
              <span className="text-[10px] text-slate-300 font-bold uppercase tracking-widest">
                y/o
              </span>
              <div className="flex-1 h-px bg-slate-100" />
            </div>

            <WhatsAppButton
              href={whatsappSuccessUrl}
              label="Notificar compra por WhatsApp"
              className="w-full py-3.5"
            />

            <p className="text-[10px] text-slate-400 text-center leading-relaxed">
              Estaremos preparando tu pedido. Igualmente, si deseas, podemos
              tener un contacto más cercano contigo para darte feedback directo
              de tu compra.
            </p>
          </div>
        </div>
      </div>
    </>
  );
}

const getPaymentMethodLabel = (method: string) => {
  const labels: Record<string, string> = {
    CARD: "Tarjeta de débito/crédito",
    PAYPAL: "PayPal",
    BINANCE_PAY: "Binance Pay USDT",
    C2P: "Pago Móvil C2P",
    WHATSAPP: "WhatsApp",
  };

  return labels[method] ?? method;
};

const getPaymentStatusLabel = (status: string) => {
  const labels: Record<string, string> = {
    PENDING: "Pendiente",
    PROCESSING: "Procesando",
    PAID: "Pagado",
    FAILED: "Fallido",
    CANCELED: "Cancelado",
  };

  return labels[status] ?? status;
};
