/**
 * Utilidades para generar links de WhatsApp con mensajes pre-armados.
 */

/**
 * Genera un link de WhatsApp para consultar por un producto individual.
 */
export const buildWhatsAppProductUrl = ({
  phone,
  title,
  price,
  priceBs,
  exchangeRateSource,
  slug,
}: {
  phone: string;
  title: string;
  price: number;
  priceBs?: number;
  exchangeRateSource?: string;
  slug: string;
}): string => {
  const productUrl = `${typeof window !== "undefined" ? window.location.origin : ""}/product/${slug}`;

  const lines = [
    `¡Hola! Deseo comprar:`,
    ``,
    `*${title}*`,
    `Precio: $${price.toLocaleString("es-ES")}`,
    priceBs
      ? `Referencia Bs: Bs. ${priceBs.toLocaleString("es-VE", {
          minimumFractionDigits: 2,
        })}${exchangeRateSource ? ` (${exchangeRateSource})` : ""}`
      : "",
    `Ver producto: ${productUrl}`,
    ``,
  ].filter(Boolean);

  const message = encodeURIComponent(lines.filter(Boolean).join("\n"));
  return `https://wa.me/${phone}?text=${message}`;
};

/**
 * Genera un link de WhatsApp para enviar el carrito completo.
 * Incluye opcionalmente los datos de entrega si el usuario los completó.
 */
export const buildWhatsAppCartUrl = ({
  phone,
  items,
  subtotal,
  subtotalBs,
  total,
  totalBs,
  exchangeRateSource,
  address,
}: {
  phone: string;
  items: {
    title: string;
    quantity: number;
    price: number;
    variantOptions?: Record<string, string>;
  }[];
  subtotal: number;
  subtotalBs?: number;
  total: number;
  totalBs?: number;
  exchangeRateSource?: string;
  address?: {
    firstName: string;
    lastName: string;
    address: string;
    address2?: string;
    city: string;
    country: string;
    phone: string;
    mrwOffice?: number;
    cedula?: string;
    shippingMethod?: "DELIVERY" | "PICKUP" | "MRW_OFFICE";
    lat?: number;
    lng?: number;
  };
}): string => {
  const itemLines = items.map((item, i) => {
    const variants = item.variantOptions
      ? Object.entries(item.variantOptions)
          .map(([k, v]) => `${k}: ${v}`)
          .join(", ")
      : "";
    return [
      `${i + 1}. *${item.title}*`,
      `   Cantidad: ${item.quantity} | $${item.price.toLocaleString("es-ES")} c/u`,
      variants ? `   ${variants}` : "",
    ]
      .filter(Boolean)
      .join("\n");
  });

  // Sección de dirección (solo si fue completada)
  let addressLines: string[] = [];
  if (address) {
    const methodStr =
      address.shippingMethod === "PICKUP"
        ? "Retiro en Tienda"
        : address.shippingMethod === "MRW_OFFICE"
          ? "Agencia MRW"
          : "Delivery a Domicilio";

    addressLines = [
      ``,
      `━━━━━━━━━━━━━━━`,
      `*Datos de Entrega:*`,
      `Método: *${methodStr}*`,
      `${address.firstName} ${address.lastName}`,
      `Teléfono: ${address.phone}`,
      address.cedula ? `Cédula: ${address.cedula}` : "",
    ];

    if (address.shippingMethod === "MRW_OFFICE" && address.mrwOffice) {
      addressLines.push(`Sucursal MRW: ${address.mrwOffice}`);
    } else if (address.shippingMethod !== "PICKUP") {
      addressLines.push(
        `${address.address}${address.address2 ? `, ${address.address2}` : ""}`,
      );
      addressLines.push(`${address.city}, ${address.country}`);

      if (address.lat && address.lng) {
        addressLines.push(
          `Ubicación exacta: https://www.google.com/maps?q=${address.lat},${address.lng}`,
        );
      }
    }

    addressLines.push(`━━━━━━━━━━━━━━━`);
  }

  const lines = [
    `¡Hola! Deseo realizar esta compra:`,
    ``,
    `*Mi Orden:*`,
    ...itemLines,
    ``,
    `━━━━━━━━━━━━━━━`,
    `Subtotal: $${subtotal.toLocaleString("es-ES", { minimumFractionDigits: 2 })}`,
    subtotalBs
      ? `Subtotal Bs: Bs. ${subtotalBs.toLocaleString("es-VE", {
          minimumFractionDigits: 2,
        })}${exchangeRateSource ? ` (${exchangeRateSource})` : ""}`
      : "",
    `Total: *$${total.toLocaleString("es-ES", { minimumFractionDigits: 2 })}*`,
    totalBs
      ? `Total Bs: *Bs. ${totalBs.toLocaleString("es-VE", {
          minimumFractionDigits: 2,
        })}*${exchangeRateSource ? ` (${exchangeRateSource})` : ""}`
      : "",
    ...addressLines,
    ``,
    `¿Cómo procedo con el pago? ¡Gracias!`,
  ];

  const message = encodeURIComponent(lines.filter(Boolean).join("\n"));
  return `https://wa.me/${phone}?text=${message}`;
};

/**
 * Genera un link de WhatsApp para notificar que la orden fue creada.
 */
export const buildWhatsAppOrderSuccessUrl = ({
  phone,
  orderId,
  total,
  totalBs,
  exchangeRateSource,
  itemsCount,
}: {
  phone: string;
  orderId: string;
  total: number;
  totalBs?: number;
  exchangeRateSource?: string;
  itemsCount: number;
}): string => {
  const shortOrderId = orderId.split("-").at(-1);
  const totalBsLine = totalBs
    ? `*Total Bs:* Bs. ${totalBs.toLocaleString("es-VE", {
        minimumFractionDigits: 2,
      })}${exchangeRateSource ? ` (${exchangeRateSource})` : ""}`
    : "";
  const lines = [
    `¡Hola! Ya hice mi compra: `,
    ``,
    `*Orden:* #${shortOrderId}`,
    `*Total:* $${total.toLocaleString("es-ES", { minimumFractionDigits: 2 })}`,
    totalBsLine,
    `*Artículos:* ${itemsCount}`,
    ``,
    `Te escribo para coordinar y hacer seguimiento. ¡Gracias!`,
  ];

  const message = encodeURIComponent(lines.filter(Boolean).join("\n"));
  return `https://wa.me/${phone}?text=${message}`;
};
