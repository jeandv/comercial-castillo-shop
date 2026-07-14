"use server";

import prisma from '@/lib/prisma';
import { PayPalOrderStatusResponse } from '@/interfaces';
import { revalidatePath } from 'next/cache';
import { requireAuth } from '@/lib/auth-guards';


export const paypalCheckPayment = async (paypalTransactionId: string) => {
  // Security VULN-006: verificar sesión activa y ownership de la orden
  const guard = await requireAuth();
  if (!guard.ok) return { ok: false, message: guard.message };

  const authToken = await getPayPalBearerToken();

  if (!authToken) {
    return {
      ok: false,
      message: "No se pudo obtener token de verificación",
    };
  }

  const resp = await verifyPayPalPayment( paypalTransactionId, authToken );

  if ( !resp ) {
    return {
      ok: false,
      message: 'Error al verificar el pago'
    }
  }

  const { status, purchase_units } = resp;
  const { invoice_id: orderId } = purchase_units[0];

  if ( status !== 'COMPLETED' ) {
    return {
      ok: false,
      message: 'Aún no se ha pagado en PayPal'
    }
  }

  // Security: verificar que la orden pertenece al usuario autenticado (IDOR protection)
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) return { ok: false, message: 'Orden no encontrada' };

  // Admins pueden verificar cualquier pago; usuarios solo el propio
  if (guard.role !== 'admin' && order.userId !== guard.userId) {
    return { ok: false, message: 'No autorizado para verificar este pago' };
  }


  try {
    await prisma.order.update({
      where: { id: orderId },
      data: {
        isPaid: true,
        paidAt: new Date(),
        paymentMethod: 'PAYPAL',
        paymentProvider: 'PAYPAL',
        paymentStatus: 'PAID',
        providerOrderId: paypalTransactionId,
      }
    });

    revalidatePath(`/orders/${orderId}`);

    return { ok: true };

  } catch (error) {
    if (process.env.NODE_ENV === 'development') console.error('[paypalCheckPayment]', error);
    return { ok: false, message: 'El pago no se pudo registrar, revisar logs' };
  }
};

const getPayPalBearerToken = async (): Promise<string | null> => {

  const PAYPAL_CLIENT_ID = process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID;
  const PAYPAL_SECRET = process.env.PAYPAL_SECRET;
  const oauth2Url = process.env.PAYPAL_OAUTH_URL ?? "";

  const base64Token = Buffer.from(
    `${PAYPAL_CLIENT_ID}:${PAYPAL_SECRET}`,
    "utf-8"
  ).toString("base64");

  const myHeaders = new Headers();
  myHeaders.append("Content-Type", "application/x-www-form-urlencoded");
  myHeaders.append("Authorization", `Basic ${base64Token}`);

  const urlencoded = new URLSearchParams();
  urlencoded.append("grant_type", "client_credentials");

  const requestOptions = {
    method: "POST",
    headers: myHeaders,
    body: urlencoded,
  };

  try {
    const result = await fetch(oauth2Url, {
      ...requestOptions,
      cache: 'no-store'
    }).then((r) => r.json());
    return result.access_token;
  } catch (error) {
    console.log(error);
    return null;
  }
};

const verifyPayPalPayment = async (
  paypalTransactionId: string,
  bearerToken: string
): Promise<PayPalOrderStatusResponse|null>  => {

  const paypalOrderUrl = `${ process.env.PAYPAL_ORDERS_URL }/${ paypalTransactionId }`;

  const myHeaders = new Headers();
  myHeaders.append(
    "Authorization",
    `Bearer ${ bearerToken }`
  );

  const requestOptions = {
    method: "GET",
    headers: myHeaders,
  };

  try {
    const resp = await fetch(paypalOrderUrl, {
      ...requestOptions,
      cache: 'no-store'
    }).then( r => r.json() );
    console.log({resp});
    return resp;
    
  } catch (error) {
    console.log(error);
    return null;
  }

};
