import { BaseEmailLayout, themeOptions } from './BaseEmailLayout';

interface Props {
  name: string;
  orderId: string;
  orderUrl: string;
}

export const UserOnTheWayEmail = ({ name, orderId, orderUrl }: Props) => {
  const shortId = orderId.split('-').at(-1);

  const innerContent = `
    <!-- Header Decorativo -->
    <tr>
      <td align="center" style="background-color: ${themeOptions.primary}; padding: 30px 20px;">
        <table role="presentation" cellpadding="0" cellspacing="0" border="0">
          <tr>
            <td align="center">
              <h1 style="margin: 0; font-size: 28px; font-weight: 800; color: #ffffff; letter-spacing: -0.5px; text-transform: uppercase;">
                ¡EN CAMINO!
              </h1>
            </td>
          </tr>
        </table>
      </td>
    </tr>

    <!-- Cuerpo Principal -->
    <tr>
      <td align="center" style="padding: 40px 30px;">
        <h2 style="margin: 0 0 15px 0; font-size: 22px; font-weight: 600; color: ${themeOptions.textMain};">
          Tu paquete ya salió de nuestras manos
        </h2>
        <p style="margin: 0 0 25px 0; font-size: 16px; color: ${themeOptions.textMuted}; line-height: 1.6;">
          ¡Buenas noticias <strong>${name}</strong>! Tu orden <strong>#${shortId}</strong> ha sido despachada y se dirige hacia ti. Te recomiendo descargar la App de MRW para seguir el estado de tu entrega y te enteres cuando este en la oficina que elegiste.
        </p>

        <!-- Redes Sociales CTA -->
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom: 35px;">
          <tr>
            <td align="center" style="background-color: ${themeOptions.secondary}; padding: 25px 20px; border-radius: 8px;">
              <p style="margin: 0 0 10px 0; font-size: 16px; color: ${themeOptions.primary}; font-weight: 700;">📸 ¿Ya lo recibiste?</p>
              <p style="margin: 0; font-size: 14px; color: ${themeOptions.textMain}; line-height: 1.5;">
                ¡Nos encantaría verlo! Tómale una foto a tu compra y etiquétanos en tus redes sociales cuando lo tengas en tus manos. 
              </p>
            </td>
          </tr>
        </table>

        <!-- Botón CTA (Safe for Outlook VML) -->
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:0 auto;">
          <tr>
            <td align="center" style="border-radius:6px; background-color: ${themeOptions.primary};">
              <!--[if mso]>
              <v:roundrect xmlns:v="urn:schemas-microsoft-com:vml" href="${orderUrl}" style="height:48px; width:240px; v-text-anchor:middle;" arcsize="12%" fill="true" stroke="false">
                <v:fill type="tile" color="${themeOptions.primary}"/>
                <v:textbox inset="0,0,0,0"><center style="color:#ffffff; font-family:Arial,sans-serif; font-size:16px; font-weight:bold;">Ver Estado de Entrega</center></v:textbox>
              </v:roundrect>
              <![endif]-->
              <!--[if !mso]><!-->
              <a href="${orderUrl}" style="display:inline-block; padding:14px 32px; font-family:-apple-system,BlinkMacSystemFont,Arial,sans-serif; font-size:16px; font-weight:bold; color:#ffffff; text-decoration:none; border-radius:6px; background-color: ${themeOptions.primary};">Ver Estado de Entrega</a>
              <!--<![endif]-->
            </td>
          </tr>
        </table>

      </td>
    </tr>
  `;

  return BaseEmailLayout({
    title: `Tu orden #${shortId} está en camino`,
    previewText: `¡Tu paquete ya casi llega, ${name}! Revisa el seguimiento...`,
    children: innerContent,
  });
};
