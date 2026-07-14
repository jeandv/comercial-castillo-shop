import { BaseEmailLayout, themeOptions } from './BaseEmailLayout';

export interface ConfirmOrderItem {
  title: string;
  quantity: number;
  price: number;
  variantOptions?: Record<string, string> | null;
}

interface Props {
  name: string;
  orderId: string;
  orderUrl: string;
  subTotal: number;
  subTotalBs?: number | null;
  tax: number;
  taxBs?: number | null;
  total: number;
  totalBs?: number | null;
  exchangeRateSource?: string | null;
  exchangeRateValue?: number | null;
  items: ConfirmOrderItem[];
  appliedCoupon?: {
    code: string;
    discountAmount: number;
    discountAmountBs?: number | null;
  } | null;
  shippingMethod: string;
  lat?: number | null;
  lng?: number | null;
  addressDetails?: {
    address: string;
    address2?: string | null;
    city: string;
    postalCode: string;
    mrwOffice?: number | null;
  };
}

export const UserConfirmOrderEmail = ({ 
  name, orderId, orderUrl, subTotal, subTotalBs, tax, taxBs, total, totalBs,
  exchangeRateSource, exchangeRateValue, items, shippingMethod, lat, lng,
  addressDetails, appliedCoupon
}: Props) => {
  const shortId = orderId.split('-').at(-1);
  const formatBs = (value?: number | null) =>
    typeof value === "number"
      ? `Bs. ${value.toLocaleString("es-VE", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}`
      : "";

  const itemsHtml = items.map(item => {
    // Formatear las opciones: "Talle: M, Color: Azul"
    const optionsText = item.variantOptions 
      ? Object.entries(item.variantOptions)
          .map(([key, value]) => `<span style="font-weight: 600;">${key}:</span> ${value}`)
          .join(' | ')
      : '';

    return `
      <tr>
        <td style="padding: 12px 0; border-bottom: 1px solid ${themeOptions.border}; font-size: 14px; color: ${themeOptions.textMain};">
          <div style="font-weight: 600;">${item.title} x${item.quantity}</div>
          ${optionsText ? `<div style="font-size: 12px; color: ${themeOptions.textMuted}; margin-top: 4px;">${optionsText}</div>` : ''}
        </td>
        <td align="right" style="padding: 12px 0; border-bottom: 1px solid ${themeOptions.border}; font-size: 14px; font-weight: 700; color: ${themeOptions.textMain};">
          $${(item.price * item.quantity).toFixed(2)}
        </td>
      </tr>
    `;
  }).join('');


  const innerContent = `
    <!-- Header Decorativo -->
    <tr>
      <td align="center" style="background-color: ${themeOptions.primary}; padding: 40px 20px;">
        <table role="presentation" cellpadding="0" cellspacing="0" border="0">
          <tr>
            <td align="center">
              <h1 style="margin: 0; font-size: 28px; font-weight: 800; color: #ffffff; letter-spacing: -0.5px; text-transform: uppercase;">
                ORDEN CONFIRMADA
              </h1>
            </td>
          </tr>
        </table>
      </td>
    </tr>

    <!-- Cuerpo Principal -->
    <tr>
      <td align="left" style="padding: 40px 30px;">
        <h2 style="margin: 0 0 15px 0; font-size: 22px; font-weight: 600; color: ${themeOptions.textMain}; text-align: center;">
          Preparando tu pedido!
        </h2>
        <p style="margin: 0 0 35px 0; font-size: 16px; color: ${themeOptions.textMuted}; line-height: 1.6; text-align: center;">
          ¡Hola <strong>${name}</strong>! Hemos recibido tu orden <strong>#${shortId}</strong> correctamente. En este momento nuestro equipo está preparando tu pedido para el envío.
        </p>

        <!-- Detalle de Compras -->
        <div style="background-color: ${themeOptions.bgCanvas}; border-radius: 8px; padding: 25px; margin-bottom: 25px;">
          <h3 style="margin: 0 0 15px 0; font-size: 16px; color: ${themeOptions.textMain}; text-transform: uppercase; letter-spacing: 1px;">Resumen de Compra</h3>
          
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
            ${itemsHtml}
            
            <!-- Desglose de Totales -->
            <tr>
              <td style="padding: 15px 0 5px 0; font-size: 14px; color: ${themeOptions.textMuted};">
                Subtotal:
              </td>
              <td align="right" style="padding: 15px 0 5px 0; font-size: 14px; color: ${themeOptions.textMain};">
                $${subTotal.toFixed(2)}
                ${subTotalBs ? `<div style="font-size: 12px; color: #16a34a; font-weight: 700; margin-top: 2px;">${formatBs(subTotalBs)}</div>` : ''}
              </td>
            </tr>
            <tr>
              <td style="padding: 5px 0 10px 0; font-size: 14px; color: ${themeOptions.textMuted}; border-bottom: 1px solid ${themeOptions.border};">
                Impuestos (IVA 15%):
              </td>
              <td align="right" style="padding: 5px 0 10px 0; font-size: 14px; color: ${themeOptions.textMain}; border-bottom: 1px solid ${themeOptions.border};">
                $${tax.toFixed(2)}
                ${taxBs ? `<div style="font-size: 12px; color: #16a34a; font-weight: 700; margin-top: 2px;">${formatBs(taxBs)}</div>` : ''}
              </td>
            </tr>
            ${appliedCoupon ? `
            <tr>
              <td style="padding: 8px 0 0 0; font-size: 14px; color: #16a34a;">
                Cupón aplicado (${appliedCoupon.code}):
              </td>
              <td align="right" style="padding: 8px 0 0 0; font-size: 14px; color: #16a34a; font-weight: 700;">
                -$${appliedCoupon.discountAmount.toFixed(2)}
                ${appliedCoupon.discountAmountBs ? `<div style="font-size: 12px; color: #16a34a; font-weight: 700; margin-top: 2px;">-${formatBs(appliedCoupon.discountAmountBs)}</div>` : ''}
              </td>
            </tr>
            ` : ''}
            <tr>
              <td style="padding: 15px 0 0 0; font-size: 16px; font-weight: 700; color: ${themeOptions.textMain};">
                Total Pagado:
              </td>
              <td align="right" style="padding: 15px 0 0 0; font-size: 20px; font-weight: 800; color: ${themeOptions.primary};">
                $${total.toFixed(2)}
                ${totalBs ? `<div style="font-size: 16px; color: #16a34a; font-weight: 800; margin-top: 4px;">${formatBs(totalBs)}</div>` : ''}
              </td>
            </tr>
            ${totalBs && exchangeRateValue ? `
            <tr>
              <td colspan="2" align="right" style="padding: 8px 0 0 0; font-size: 11px; color: ${themeOptions.textMuted};">
                Referencia calculada con ${exchangeRateSource ?? 'tasa seleccionada'}: ${formatBs(exchangeRateValue)}
              </td>
            </tr>
            ` : ''}
          </table>
        </div>

        <!-- Información de Entrega -->
        <div style="background-color: ${themeOptions.bgCanvas}; border-radius: 8px; padding: 25px; margin-bottom: 35px;">
          <h3 style="margin: 0 0 15px 0; font-size: 16px; color: ${themeOptions.textMain}; text-transform: uppercase; letter-spacing: 1px;">Información de Entrega</h3>
          
          <div style="margin-bottom: 12px;">
            <span style="background-color: ${themeOptions.primary}15; color: ${themeOptions.primary}; padding: 4px 10px; border-radius: 4px; font-size: 13px; font-weight: bold;">
              ${shippingMethod === 'PICKUP' ? '🛒 Retiro en Tienda' :
                shippingMethod === 'MRW_OFFICE' ? '🏢 Agencia MRW' :
                  '🏍️ Delivery'}
            </span>
          </div>

          ${shippingMethod === 'PICKUP' ? `
            <p style="margin: 10px 0 0 0; font-size: 14px; color: ${themeOptions.textMain};">
              <strong>Recoger en:</strong> Calle 24 entre Av. 28 y 30, San Felipe, Edo. Yaracuy.
            </p>
          ` : `
            <div style="font-size: 14px; color: ${themeOptions.textMain}; line-height: 1.5;">
              <strong>${addressDetails?.address}</strong><br/>
              ${addressDetails?.address2 ? `${addressDetails.address2}<br/>` : ''}
              ${addressDetails?.city}, ${addressDetails?.postalCode}<br/>
              ${addressDetails?.mrwOffice ? `<span style="color: #ea580c; font-weight: bold;">Sucursal MRW: ${addressDetails.mrwOffice}</span><br/>` : ''}
              
              ${lat && lng ? `
                <div style="margin-top: 15px;">
                  <a href="https://www.google.com/maps?q=${lat},${lng}" 
                     style="background-color: #10b981; color: white; padding: 8px 16px; border-radius: 6px; font-size: 13px; font-weight: bold; text-decoration: none; display: inline-block;">
                    📍 Ver Ubicación Exacta
                  </a>
                </div>
              ` : ''}
            </div>
          `}
        </div>


        <!-- Botón CTA (Safe for Outlook VML) -->
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:0 auto;">
          <tr>
            <td align="center" style="border-radius:6px; background-color: ${themeOptions.primary};">
              <!--[if mso]>
              <v:roundrect xmlns:v="urn:schemas-microsoft-com:vml" href="${orderUrl}" style="height:48px; width:240px; v-text-anchor:middle;" arcsize="12%" fill="true" stroke="false">
                <v:fill type="tile" color="${themeOptions.primary}"/>
                <v:textbox inset="0,0,0,0"><center style="color:#ffffff; font-family:Arial,sans-serif; font-size:16px; font-weight:bold;">Ver Detalle de Orden</center></v:textbox>
              </v:roundrect>
              <![endif]-->
              <!--[if !mso]><!-->
              <a href="${orderUrl}" style="display:inline-block; padding:14px 32px; font-family:-apple-system,BlinkMacSystemFont,Arial,sans-serif; font-size:16px; font-weight:bold; color:#ffffff; text-decoration:none; border-radius:6px; background-color: ${themeOptions.primary};">Ver Detalle de Orden</a>
              <!--<![endif]-->
            </td>
          </tr>
        </table>

      </td>
    </tr>
  `;

  return BaseEmailLayout({
    title: `Tu orden #${shortId} está confirmada`,
    previewText: `¡Hola ${name}! Hemos recibido tu orden y ya la estamos preparando...`,
    children: innerContent,
  });
};
