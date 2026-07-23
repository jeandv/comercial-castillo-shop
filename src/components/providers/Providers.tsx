"use client";

import { PayPalScriptProvider } from '@paypal/react-paypal-js';
import { SessionProvider } from "next-auth/react";

import { QueryProvider } from "./QueryProvider";

interface Props {
  children: React.ReactNode;
}

export const Providers = ({ children }: Props) => {
  const paypalClientId = process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID;

  const content = (
    <QueryProvider>
      <SessionProvider>{children}</SessionProvider>
    </QueryProvider>
  );

  // Solo montamos el provider de PayPal si hay un client-id configurado.
  // Sin client-id, el SDK de PayPal falla al cargar y tira abajo TODA la app
  // en el cliente. La tienda no debe depender de que PayPal esté configurado.
  if (!paypalClientId) {
    return content;
  }

  return (
    <PayPalScriptProvider options={{
      clientId: paypalClientId,
      intent: 'capture',
      currency: 'USD',
      components: 'buttons,funding-eligibility,marks',
    }}>
      {content}
    </PayPalScriptProvider>
  );
};
