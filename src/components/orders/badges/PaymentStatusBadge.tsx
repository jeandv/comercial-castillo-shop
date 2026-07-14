"use client";

import { useState } from "react";
import { updatePaymentStatus } from "@/actions/payments/update-payment-status";
import { IoCardOutline } from "react-icons/io5";
import clsx from "clsx";

interface Props {
  orderId: string;
  isPaid: boolean;
  isEditable?: boolean;
}

export const PaymentStatusBadge = ({
  orderId,
  isPaid,
  isEditable = false,
}: Props) => {
  const [paid, setPaid] = useState(isPaid);
  const [isUpdating, setIsUpdating] = useState(false);

  const onPaymentChange = async (newPaid: boolean) => {
    if (!isEditable) return;
    setIsUpdating(true);
    setPaid(newPaid);

    const { ok, message } = await updatePaymentStatus(orderId, newPaid);

    setIsUpdating(false);
    if (!ok) {
      alert(message || "No se pudo actualizar el estado de pago");
      setPaid(isPaid); // Revert
    }
  };

  return (
    <div className="relative inline-block min-w-[90px]">
      <div
        className={clsx(
          "flex items-center px-2 py-1 rounded-md border transition-all duration-200",
          isEditable && "cursor-pointer hover:shadow-sm hover:brightness-95",
          isUpdating && "opacity-50 pointer-events-none",
          paid
            ? "bg-green-50 border-green-100 text-green-700"
            : "bg-amber-50 border-amber-100 text-amber-700",
        )}
      >
        {!isEditable && (
          <IoCardOutline className="mr-1.5 w-4 h-4 flex-shrink-0" />
        )}

        {isEditable ? (
          <>
            <select
              value={paid ? "paid" : "pending"}
              onChange={(e) => onPaymentChange(e.target.value === "paid")}
              className="w-full bg-transparent border-0 p-0 text-[10px] font-bold uppercase tracking-wider focus:ring-0 cursor-pointer appearance-none pr-2 leading-none"
            >
              <option
                value="paid"
                className="bg-white text-slate-900 border-0 uppercase"
              >
                Pagado
              </option>
              <option
                value="pending"
                className="bg-white text-slate-900 border-0 uppercase"
              >
                Pendiente
              </option>
            </select>
            <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none opacity-60">
              <svg
                width="10"
                height="10"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="6 9 12 15 18 9"></polyline>
              </svg>
            </div>
          </>
        ) : (
          <span className="text-[10px] font-bold uppercase tracking-wider leading-none">
            {paid ? "Pagado" : "Pendiente"}
          </span>
        )}
      </div>
    </div>
  );
};
