"use client";

import { OrderStatus } from "@prisma/client";
import { useState, useTransition } from "react";
import { updateOrderStatus } from "@/actions";
import { clsx } from "clsx";
import { IoCheckmarkOutline, IoRefreshOutline } from "react-icons/io5";

interface Props {
  orderId: string;
  currentStatus: OrderStatus;
}

export const OrderStatusUpdater = ({ orderId, currentStatus }: Props) => {
  const [isPending, startTransition] = useTransition();
  const [successMsg, setSuccessMsg] = useState("");

  const handleStatusChange = (newStatus: OrderStatus) => {
    if (newStatus === currentStatus) return;

    startTransition(async () => {
      const { ok, message } = await updateOrderStatus(orderId, newStatus);
      if (ok) {
        setSuccessMsg("Estado actualizado y correo enviado");
        setTimeout(() => setSuccessMsg(""), 3000);
      } else {
        alert(message);
      }
    });
  };

  const statusOptions = [
    { value: "RECEIVED", label: "Confirmado" },
    { value: "ON_THE_WAY", label: "En camino" },
    { value: "DELIVERED", label: "Entregado" },
  ];

  return (
    <div className="bg-white rounded-md shadow-premium border border-slate-100 p-6 mb-10 animate-fade-in relative">
      {isPending && (
        <div className="absolute inset-0 bg-white/50 backdrop-blur-[2px] z-20 flex items-center justify-center rounded-md">
          <IoRefreshOutline className="animate-spin text-primary-500 w-8 h-8" />
        </div>
      )}

      <h3 className="text-xl font-bold text-slate-800 mb-1">
        Administración de Envíos
      </h3>
      <p className="text-sm text-slate-500 mb-6 font-medium">
        Modifica el estado para enviar correo y actualizar el tracking.
      </p>

      <div className="flex flex-wrap gap-3">
        {statusOptions.map((opt) => {
          const isSelected = currentStatus === opt.value;
          return (
            <button
              key={opt.value}
              disabled={isPending || isSelected}
              onClick={() => handleStatusChange(opt.value as OrderStatus)}
              className={clsx(
                "flex items-center px-5 py-3 rounded-md font-bold text-sm transition-all duration-300",
                isSelected
                  ? "bg-primary-600 text-white ring-2 ring-primary-200 ring-offset-2 cursor-default shadow-lg shadow-primary-500/30"
                  : "bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200",
              )}
            >
              {isSelected && <IoCheckmarkOutline className="mr-2 w-5 h-5" />}
              {opt.label}
            </button>
          );
        })}
      </div>

      {successMsg && (
        <div className="mt-4 p-3 bg-green-50 text-green-700 text-sm font-bold rounded-md flex items-center animate-fade-in">
          <IoCheckmarkOutline className="w-5 h-5 mr-2" />
          {successMsg}
        </div>
      )}
    </div>
  );
};
