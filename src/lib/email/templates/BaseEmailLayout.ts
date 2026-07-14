// src/lib/email/templates/BaseEmailLayout.ts

export const themeOptions = {
  primary: '#4f46e5',     // Indigo 600 - Color principal (botones, iconos, llamadas a la acción)
  secondary: '#e0e7ff',   // Indigo 100 - Superiores o acentos ligeros
  textMain: '#1e293b',    // Slate 800 - Texto principal
  textMuted: '#64748b',   // Slate 500 - Texto secundario
  bgCanvas: '#f1f5f9',    // Slate 100 - Fondo exterior
  bgSurface: '#ffffff',   // White - Fondo de la tarjeta (card)
  border: '#e2e8f0',      // Slate 200 - Bordes sutiles
};

export const BaseEmailLayout = ({
  previewText,
  title,
  children,
  footerText = 'Recibes este correo por tu compra en My Shop.<br/>Gracias por confiar en nosotros.',
}: {
  previewText: string;
  title: string;
  children: string;
  footerText?: string;
}) => {
  return `
<!DOCTYPE html>
<html lang="es" xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <meta name="x-apple-disable-message-reformatting">
  <meta name="format-detection" content="telephone=no,address=no,email=no,date=no,url=no">
  <title>${title}</title>
  <!--[if mso]>
  <noscript><xml>
    <o:OfficeDocumentSettings>
      <o:AllowPNG/>
      <o:PixelPerInch>96</o:PixelPerInch>
    </o:OfficeDocumentSettings>
  </xml></noscript>
  <![endif]-->
  <style>
    table, td { mso-table-lspace:0pt; mso-table-rspace:0pt; }
    img { -ms-interpolation-mode:bicubic; border:0; height:auto; line-height:100%; outline:none; text-decoration:none; }
    body { margin:0; padding:0; width:100%!important; -webkit-text-size-adjust:100%; -ms-text-size-adjust:100%; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; }

    @media only screen and (max-width: 600px) {
      .mobile-full-width { width: 100% !important; border-radius: 0px !important; }
      .mobile-padding { padding-left: 16px !important; padding-right: 16px !important; }
    }
  </style>
</head>
<body style="margin:0; padding:0; background-color:${themeOptions.bgCanvas};">
  <!-- Preview text (hidden preheader) -->
  <div style="display:none; max-height:0; overflow:hidden;">
    ${previewText}&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;
  </div>

  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:${themeOptions.bgCanvas};">
    <tr>
      <td align="center" style="padding: 40px 0;" class="mobile-padding">
        <!-- Main Card -->
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" class="mobile-full-width" style="background-color:${themeOptions.bgSurface}; border-radius:12px; overflow:hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06); border: 1px solid ${themeOptions.border};">
          <!-- CONTENT -->
          ${children}
          
          <!-- FOOTER -->
          <tr>
            <td align="center" style="padding: 30px; background-color: #fafafa; border-top: 1px solid ${themeOptions.border};">
              
              <!-- Redes Sociales -->
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="margin: 0 auto 20px auto;">
                <tr>                  <td style="padding: 0 10px;">
                    <a href="https://instagram.com" target="_blank" style="display: inline-block; text-decoration: none;">
                      <table role="presentation" width="36" height="36" cellpadding="0" cellspacing="0" border="0" style="border-collapse: collapse;">
                        <tr>
                          <td align="center" valign="middle" style="width: 36px; height: 36px; min-width: 36px; min-height: 36px; background-color: ${themeOptions.primary}; border-radius: 50%; line-height: 0; font-size: 0; padding: 0;">
                            <img src="https://cdn-icons-png.flaticon.com/512/1384/1384031.png" width="22" height="22" alt="Instagram" style="display: inline-block; opacity: 0.9; margin: 0; padding: 0;" />
                          </td>
                        </tr>
                      </table>
                    </a>
                  </td>
                  <td style="padding: 0 10px;">
                    <a href="https://facebook.com" target="_blank" style="display: inline-block; text-decoration: none;">
                      <table role="presentation" width="36" height="36" cellpadding="0" cellspacing="0" border="0" style="border-collapse: collapse;">
                        <tr>
                          <td align="center" valign="middle" style="width: 36px; height: 36px; min-width: 36px; min-height: 36px; background-color: ${themeOptions.primary}; border-radius: 50%; line-height: 0; font-size: 0; padding: 0;">
                            <img src="https://cdn-icons-png.flaticon.com/512/1384/1384005.png" width="22" height="22" alt="Facebook" style="display: inline-block; opacity: 0.9; margin: 0; padding: 0;" />
                          </td>
                        </tr>
                      </table>
                    </a>
                  </td>
                  <td style="padding: 0 10px;">
                    <a href="https://twitter.com" target="_blank" style="display: inline-block; text-decoration: none;">
                      <table role="presentation" width="36" height="36" cellpadding="0" cellspacing="0" border="0" style="border-collapse: collapse;">
                        <tr>
                          <td align="center" valign="middle" style="width: 36px; height: 36px; min-width: 36px; min-height: 36px; background-color: ${themeOptions.primary}; border-radius: 50%; line-height: 0; font-size: 0; padding: 0;">
                            <img src="https://cdn-icons-png.flaticon.com/512/1384/1384017.png" width="22" height="22" alt="Twitter" style="display: inline-block; opacity: 0.9; margin: 0; padding: 0;" />
                          </td>
                        </tr>
                      </table>
                    </a>
                  </td>
                  <td style="padding: 0 10px;">
                    <a href="https://tiktok.com" target="_blank" style="display: inline-block; text-decoration: none;">
                      <table role="presentation" width="36" height="36" cellpadding="0" cellspacing="0" border="0" style="border-collapse: collapse;">
                        <tr>
                          <td align="center" valign="middle" style="width: 36px; height: 36px; min-width: 36px; min-height: 36px; background-color: ${themeOptions.primary}; border-radius: 50%; line-height: 0; font-size: 0; padding: 0;">
                            <img src="https://cdn-icons-png.flaticon.com/512/3046/3046128.png" width="22" height="22" alt="TikTok" style="display: inline-block; opacity: 0.9; margin: 0; padding: 0;" />
                          </td>
                        </tr>

                      </table>
                    </a>
                  </td>
                </tr>
              </table>
              <p style="margin: 0; font-size: 13px; color: ${themeOptions.textMuted}; line-height: 1.5;">
                ${footerText}
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `;
};
