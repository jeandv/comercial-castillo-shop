'use server';

import nodemailer from 'nodemailer';
import { 
  UserConfirmOrderEmail, 
  UserOnTheWayEmail, 
  AdminNewOrderAlertEmail,
  type AdminOrderAlertProps
} from '@/lib/email/templates';
import type { AppliedCouponSummary } from '@/interfaces';

// El transportador se configura una sola vez
let transporterCache: nodemailer.Transporter | null = null;

const getTransporter = () => {
  if (transporterCache) return transporterCache;

  const user = process.env.MAIL_USER;
  const pass = process.env.MAIL_PASS;
  const host = process.env.MAIL_HOST || 'smtp.gmail.com';
  const port = Number(process.env.MAIL_PORT) || 465;

  if (!user || !pass) {
    console.warn('⚠️ ADVERTENCIA: MAIL_USER o MAIL_PASS no configurados en .env');
  }

  // Si el host es Gmail, usamos el preset de 'service' que es más confiable
  if (host.includes('gmail.com')) {
    transporterCache = nodemailer.createTransport({
      service: 'gmail',
      auth: { user, pass },
    });
  } else {
    // Para otros proveedores (Resend, SendGrid, etc.)
    transporterCache = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
    });
  }

  return transporterCache;
};




const getAppUrl = () => process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

export const sendOrderConfirmationEmail = async (
  email: string, 
  name: string, 
  orderId: string, 
  subTotal: number,
  tax: number,
  total: number, 
  items: { title: string; quantity: number; price: number }[],
  shippingMethod: string,
  lat?: number | null,
  lng?: number | null,
  addressDetails?: {
    address: string;
    address2?: string | null;
    city: string;
    postalCode: string;
    mrwOffice?: number | null;
  },
  appliedCoupon?: AppliedCouponSummary | null,
  bolivarSnapshot?: {
    subTotalBs?: number | null;
    taxBs?: number | null;
    totalBs?: number | null;
    couponDiscountAmountBs?: number | null;
    exchangeRateSource?: string | null;
    exchangeRateValue?: number | null;
  },
) => {
  try {
    const transporter = getTransporter();
    // Uso concatenación simple para evitar errores de escape de caracteres extraños en el compilador
    const orderUrl = getAppUrl() + '/orders/' + orderId;

    const htmlContent = UserConfirmOrderEmail({
      name: name,
      orderId: orderId,
      orderUrl: orderUrl,
      subTotal: subTotal,
      subTotalBs: bolivarSnapshot?.subTotalBs,
      tax: tax,
      taxBs: bolivarSnapshot?.taxBs,
      total: total,
      totalBs: bolivarSnapshot?.totalBs,
      exchangeRateSource: bolivarSnapshot?.exchangeRateSource,
      exchangeRateValue: bolivarSnapshot?.exchangeRateValue,
      items: items,
      shippingMethod,
      lat,
      lng,
      addressDetails,
      appliedCoupon: appliedCoupon
        ? {
            ...appliedCoupon,
            discountAmountBs: bolivarSnapshot?.couponDiscountAmountBs,
          }
        : null,
    });


    await transporter.sendMail({
      from: `"My Shop" <${process.env.MAIL_USER}>`,
      to: email,
      subject: '[My Shop] Confirmación de tu orden #' + orderId.split('-').at(-1),
      html: htmlContent,
    });

    return { ok: true };
  } catch (error) {
    console.error('Error enviando email confirmación:', error);
    return { ok: false };
  }
};


export const sendOrderOnTheWayEmail = async (email: string, name: string, orderId: string) => {
  try {
    const transporter = getTransporter();
    const orderUrl = getAppUrl() + '/orders/' + orderId;

    const htmlContent = UserOnTheWayEmail({
      name: name,
      orderId: orderId,
      orderUrl: orderUrl
    });

    await transporter.sendMail({
      from: `"My Shop Envíos" <${process.env.MAIL_USER}>`,
      to: email,
      subject: '[My Shop] Tu paquete está en camino 🚚',
      html: htmlContent,
    });

    return { ok: true };
  } catch (error) {
    console.error('Error enviando email en camino:', error);
    return { ok: false };
  }
};

export const sendAdminAlertEmail = async (orderData: AdminOrderAlertProps) => {
  try {
    const transporter = getTransporter();
    const htmlContent = AdminNewOrderAlertEmail(orderData);
    
    const adminEmail = process.env.ADMIN_EMAIL_ALERT || 'ytjean23@gmail.com';

    await transporter.sendMail({
      from: `"MyShop" <${process.env.MAIL_USER}>`,
      to: adminEmail,
      subject: 'ALERTA: Nueva venta generada',
      html: htmlContent,
    });

    return { ok: true };
  } catch (error) {
    console.error('Error enviando alerta al admin:', error);
    return { ok: false };
  }
};
