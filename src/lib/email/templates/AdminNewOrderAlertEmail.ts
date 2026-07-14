import { BaseEmailLayout, themeOptions } from './BaseEmailLayout';

export interface AdminOrderAlertProps {
  orderId: string;
  subTotal: number;
  subTotalBs?: number | null;
  tax: number;
  taxBs?: number | null;
  total: number;
  totalBs?: number | null;
  exchangeRateSource?: string | null;
  exchangeRateValue?: number | null;
  couponDiscountAmount?: number;
  couponDiscountAmountBs?: number | null;
  couponCode?: string;
  itemsInOrder: number;
  items: { 
    title: string; 
    quantity: number; 
    price: number;
    variantOptions?: Record<string, string> | null; 
  }[];
  customer: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    cedula?: string | null;
  };
  address: {
    address: string;
    address2?: string | null;
    city: string;
    countryId: string;
    postalCode: string;
    mrwOffice?: number | null;
    shippingMethod: string;
    lat?: number | null;
    lng?: number | null;
  };
}

export const AdminNewOrderAlertEmail = (data: AdminOrderAlertProps) => {
  const shortId = data.orderId.split('-').at(-1);
  const formatBs = (value?: number | null) =>
    typeof value === "number"
      ? `Bs. ${value.toLocaleString("es-VE", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}`
      : "";

  const itemsHtml = data.items.map(item => {
    const optionsText = item.variantOptions 
      ? Object.entries(item.variantOptions)
          .map(([key, value]) => `<span style="font-weight: 600;">${key}:</span> ${value}`)
          .join(' | ')
      : '';

    return `
      <tr>
        <td style="padding: 8px 0; border-bottom: 1px solid ${themeOptions.border}; font-size: 13px; color: ${themeOptions.textMain};">
          <div style="font-weight: 600;">${item.title} <span style="font-weight: normal; color: ${themeOptions.textMuted}; font-size: 11px;">x${item.quantity}</span></div>
          ${optionsText ? `<div style="font-size: 11px; color: ${themeOptions.textMuted}; margin-top: 2px;">${optionsText}</div>` : ''}
        </td>
        <td align="right" style="padding: 8px 0; border-bottom: 1px solid ${themeOptions.border}; font-size: 13px; font-weight: 700; color: ${themeOptions.textMain};">
          $${(item.price * item.quantity).toFixed(2)}
        </td>
      </tr>
    `;
  }).join('');



  const innerContent = `
    <!-- Header Decorativo (Admin Style) -->
    <tr>
      <td align="center" style="background-color: ${themeOptions.textMain}; padding: 25px 20px;">
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
          <tr>
            <td align="left">
              <span style="background-color: #ef4444; color: white; padding: 4px 8px; border-radius: 4px; font-size: 11px; font-weight: bold; text-transform: uppercase; letter-spacing: 1px;">Admin Alert</span>
            </td>
            <td align="right">
              <span style="color: #94a3b8; font-size: 14px; font-weight: bold;">#${shortId}</span>
            </td>
          </tr>
          <tr>
            <td colspan="2" align="left" style="padding-top: 15px;">
              <h1 style="margin: 0; font-size: 24px; font-weight: 700; color: #ffffff;">Nueva Venta Registrada</h1>
            </td>
          </tr>
        </table>
      </td>
    </tr>

    <!-- Cuerpo Principal (Datos) -->
    <tr>
      <td align="left" style="padding: 30px;">
        <!-- Card de Resumen de Venta -->
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom: 25px; background-color: ${themeOptions.bgCanvas}; border-radius: 8px; padding: 15px;">
          <tr>
            <td width="30%">
              <p style="margin: 0; font-size: 11px; color: ${themeOptions.textMuted}; text-transform: uppercase;">Subtotal</p>
              <p style="margin: 3px 0 0 0; font-size: 15px; color: ${themeOptions.textMain}; font-weight: bold;">$${data.subTotal.toFixed(2)}</p>
              ${data.subTotalBs ? `<p style="margin: 2px 0 0 0; font-size: 11px; color: #16a34a; font-weight: bold;">${formatBs(data.subTotalBs)}</p>` : ''}
            </td>
            <td width="30%">
              <p style="margin: 0; font-size: 11px; color: ${themeOptions.textMuted}; text-transform: uppercase;">Tax (15%)</p>
              <p style="margin: 3px 0 0 0; font-size: 15px; color: ${themeOptions.textMain}; font-weight: bold;">$${data.tax.toFixed(2)}</p>
              ${data.taxBs ? `<p style="margin: 2px 0 0 0; font-size: 11px; color: #16a34a; font-weight: bold;">${formatBs(data.taxBs)}</p>` : ''}
            </td>
            <td width="30%">
              <p style="margin: 0; font-size: 11px; color: ${themeOptions.textMuted}; text-transform: uppercase;">Total</p>
              <p style="margin: 3px 0 0 0; font-size: 18px; color: ${themeOptions.primary}; font-weight: 800;">$${data.total.toFixed(2)}</p>
              ${data.totalBs ? `<p style="margin: 2px 0 0 0; font-size: 13px; color: #16a34a; font-weight: 800;">${formatBs(data.totalBs)}</p>` : ''}
            </td>
            <td width="10%" align="right">
              <p style="margin: 0; font-size: 11px; color: ${themeOptions.textMuted}; text-transform: uppercase;">Items</p>
              <p style="margin: 3px 0 0 0; font-size: 15px; color: ${themeOptions.textMain}; font-weight: bold;">${data.itemsInOrder}</p>
            </td>
          </tr>
          ${data.couponDiscountAmount && data.couponDiscountAmount > 0 ? `
          <tr>
            <td colspan="4" style="padding-top: 12px; font-size: 12px; color: ${themeOptions.textMuted};">
              Cupón aplicado${data.couponCode ? `: <strong style="color: ${themeOptions.primary};">${data.couponCode}</strong>` : ''} 
              <span style="float:right; color: #16a34a; font-weight: 700;">-$${data.couponDiscountAmount.toFixed(2)}${data.couponDiscountAmountBs ? `<br/>-${formatBs(data.couponDiscountAmountBs)}` : ''}</span>
            </td>
          </tr>
          ` : ''}
          ${data.totalBs && data.exchangeRateValue ? `
          <tr>
            <td colspan="4" style="padding-top: 10px; font-size: 11px; color: ${themeOptions.textMuted};">
              Referencia Bs. calculada con ${data.exchangeRateSource ?? 'tasa seleccionada'}: <strong>${formatBs(data.exchangeRateValue)}</strong>
            </td>
          </tr>
          ` : ''}
        </table>

        <!-- Detalle de Productos -->
        <h3 style="margin: 0 0 10px 0; font-size: 14px; color: ${themeOptions.textMain}; text-transform: uppercase; letter-spacing: 0.5px;">Artículos en la Orden</h3>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom: 25px;">
          ${itemsHtml}
        </table>

        <!-- Datos del Cliente -->
        <h3 style="margin: 0 0 10px 0; font-size: 16px; color: ${themeOptions.textMain}; border-bottom: 2px solid ${themeOptions.border}; padding-bottom: 5px;">Datos del Cliente</h3>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom: 25px;">
          <tr>
            <td style="padding: 5px 0; font-size: 14px; color: ${themeOptions.textMuted};" width="120">Nombre:</td>
            <td style="padding: 5px 0; font-size: 14px; color: ${themeOptions.textMain}; font-weight: 600;">${data.customer.firstName} ${data.customer.lastName}</td>
          </tr>
          <tr>
            <td style="padding: 5px 0; font-size: 14px; color: ${themeOptions.textMuted};">Email:</td>
            <td style="padding: 5px 0; font-size: 14px; color: ${themeOptions.primary}; font-weight: 600;">
              <a href="mailto:${data.customer.email}" style="color: ${themeOptions.primary}; text-decoration: none;">${data.customer.email}</a>
            </td>
          </tr>
          <tr>
            <td style="padding: 5px 0; font-size: 14px; color: ${themeOptions.textMuted};">Teléfono:</td>
            <td style="padding: 5px 0; font-size: 14px; color: ${themeOptions.textMain}; font-weight: 600;">${data.customer.phone}</td>
          </tr>
          ${data.customer.cedula ? `
          <tr>
            <td style="padding: 5px 0; font-size: 14px; color: ${themeOptions.textMuted};">Cédula:</td>
            <td style="padding: 5px 0; font-size: 14px; color: ${themeOptions.textMain}; font-weight: 600;">${data.customer.cedula}</td>
          </tr>` : ''}
        </table>

        <!-- Datos de Envío -->
        <h3 style="margin: 0 0 10px 0; font-size: 16px; color: ${themeOptions.textMain}; border-bottom: 2px solid ${themeOptions.border}; padding-bottom: 5px;">Información de Envío</h3>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom: 10px;">
          <tr>
            <td style="padding: 5px 0; font-size: 14px; color: ${themeOptions.textMain};">
              <div style="margin-bottom: 8px;">
                <span style="background-color: ${themeOptions.primary}15; color: ${themeOptions.primary}; padding: 3px 8px; border-radius: 4px; font-size: 12px; font-weight: bold;">
                  ${data.address.shippingMethod === 'PICKUP' ? '🛒 Retiro en Tienda' :
                    data.address.shippingMethod === 'MRW_OFFICE' ? '🏢 Agencia MRW' :
                      '🏍️ Delivery'}
                </span>
              </div>
              
              ${data.address.shippingMethod !== 'PICKUP' ? `
                <strong>${data.address.address}</strong><br/>
                ${data.address.address2 ? `${data.address.address2}<br/>` : ''}
                ${data.address.city}, ${data.address.postalCode} - ${data.address.countryId}
                ${data.address.mrwOffice ? `<br/><span style="color: #ea580c; font-weight: bold;">MRW Office: ${data.address.mrwOffice}</span>` : ''}
                
                ${data.address.lat && data.address.lng ? `
                  <div style="margin-top: 10px;">
                    <a href="https://www.google.com/maps?q=${data.address.lat},${data.address.lng}" 
                       style="background-color: #10b981; color: white; padding: 6px 12px; border-radius: 6px; font-size: 12px; font-weight: bold; text-decoration: none; display: inline-block;">
                      📍 Ver Ubicación Exacta
                    </a>
                  </div>
                ` : ''}
              ` : `
                <strong>Recoger en:</strong> Calle 24 entre Av. 28 y 30, San Felipe, Edo. Yaracuy
              `}
            </td>
          </tr>
        </table>
        
      </td>
    </tr>
  `;

  return BaseEmailLayout({
    title: `[ALERTA ADMIN] Nueva Orden #${shortId}`,
    previewText: `Has recibido una nueva orden de ${data.customer.firstName} por $${data.total.toFixed(2)}`,
    children: innerContent,
  });
};
