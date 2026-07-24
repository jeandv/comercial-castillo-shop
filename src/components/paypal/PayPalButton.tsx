'use client';


import { PayPalButtons, usePayPalScriptReducer } from '@paypal/react-paypal-js';
import { CreateOrderData, CreateOrderActions, OnApproveActions, OnApproveData } from '@paypal/paypal-js';
import { paypalCheckPayment, setTransactionId } from '@/actions';

interface Props {
  orderId: string;
  amount: number;
}



// Providers.tsx sólo monta el PayPalScriptProvider si hay client-id configurado.
// Sin él, usePayPalScriptReducer revienta por falta de contexto, así que el guard
// va acá y no en cada consumidor.
const isPayPalConfigured = Boolean(process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID);

export const PayPalButton = ({ orderId, amount }: Props) => {

  if ( !isPayPalConfigured ) {
    return (
      <div className="rounded-md border border-amber-100 bg-amber-50 p-4 text-sm font-bold text-amber-800">
        El pago con PayPal no está disponible en este momento. Contactanos para
        coordinar el pago de tu orden.
      </div>
    )
  }

  return <PayPalButtonInner orderId={ orderId } amount={ amount } />;
}


// El hook vive en el componente interno: sólo se monta cuando el provider existe.
const PayPalButtonInner = ({ orderId, amount }: Props) => {

  const [{ isPending }] = usePayPalScriptReducer();

  const rountedAmount = (Math.round(amount * 100)) / 100; //123.23


  if ( isPending ) {
    return (
      <div className="animate-pulse mb-16">
        <div className="h-11 bg-gray-300 rounded" />
        <div className="h-11 bg-gray-300 rounded mt-2" />
      </div>
    )
  }


  const createOrder = async(data: CreateOrderData, actions: CreateOrderActions): Promise<string> => {

    const transactionId = await actions.order.create({
      intent: 'CAPTURE',
      purchase_units: [
        {
          invoice_id: orderId,
          amount: {
            currency_code: 'USD',
            value: `${ rountedAmount }`,
          }

        }
      ]
    });

    const { ok } = await setTransactionId( orderId, transactionId );
    if ( !ok ) {
      throw new Error('No se pudo actualizar la orden');
    }

    return transactionId;
  }

  const onApprove = async(data: OnApproveData, actions: OnApproveActions) => {
    
    const details = await actions.order?.capture();
    if ( !details?.id ) return;

    await paypalCheckPayment( details.id );

  }




  return (
    <div className="relative z-0">
      <PayPalButtons 
        createOrder={ createOrder }
        onApprove={ onApprove }
      />
    </div>
  )
}