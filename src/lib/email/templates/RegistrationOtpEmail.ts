import { BaseEmailLayout, themeOptions } from './BaseEmailLayout';

type Props = {
  name: string;
  otp: string;
  expiresInMinutes: number;
};

export const RegistrationOtpEmail = ({ name, otp, expiresInMinutes }: Props) => {
  return BaseEmailLayout({
    title: 'Verifica tu registro en My Shop',
    previewText: `Tu código de verificación de My Shop es ${otp}`,
    footerText: 'Recibes este correo porque intentaste crear una cuenta en My Shop.<br/>Si no fuiste tú, puedes ignorarlo.',
    children: `
      <tr>
        <td style="padding: 0; background-color: ${themeOptions.primary};">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
            <tr>
              <td style="padding: 30px 34px;">
                <p style="margin: 0 0 8px 0; color: #dbeafe; font-size: 13px; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase;">
                  Verificación de cuenta
                </p>
                <h1 style="margin: 0; color: #ffffff; font-size: 28px; line-height: 1.2; font-weight: 800;">
                  Confirma tu correo para entrar a My Shop
                </h1>
              </td>
            </tr>
          </table>
        </td>
      </tr>

      <tr>
        <td class="mobile-padding" style="padding: 34px;">
          <p style="margin: 0 0 16px 0; color: ${themeOptions.textMain}; font-size: 16px; line-height: 1.6;">
            Hola ${name},
          </p>
          <p style="margin: 0 0 24px 0; color: ${themeOptions.textMuted}; font-size: 15px; line-height: 1.7;">
            Usa este código para finalizar tu registro. La cuenta solo se creará cuando completes esta verificación.
          </p>

          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin: 0 0 24px 0;">
            <tr>
              <td align="center" style="padding: 22px; border: 1px solid ${themeOptions.border}; border-radius: 10px; background-color: #f8fafc;">
                <p style="margin: 0 0 8px 0; color: ${themeOptions.textMuted}; font-size: 12px; font-weight: 700; letter-spacing: 0.16em; text-transform: uppercase;">
                  Código OTP
                </p>
                <p style="margin: 0; color: ${themeOptions.textMain}; font-family: 'Courier New', Courier, monospace; font-size: 38px; line-height: 1; font-weight: 800; letter-spacing: 0.18em;">
                  ${otp}
                </p>
              </td>
            </tr>
          </table>

          <p style="margin: 0 0 16px 0; color: ${themeOptions.textMuted}; font-size: 14px; line-height: 1.6;">
            Este código vence en ${expiresInMinutes} minutos. Si no solicitaste este registro, puedes ignorar este correo.
          </p>
          <p style="margin: 0; color: ${themeOptions.textMuted}; font-size: 13px; line-height: 1.6;">
            Por seguridad, no compartas este código con nadie.
          </p>
        </td>
      </tr>
    `,
  });
};
