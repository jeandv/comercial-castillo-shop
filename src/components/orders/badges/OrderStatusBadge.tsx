"use client";

import { useState } from "react";
import { updateOrderStatus } from "@/actions/order/update-order-status";
import { OrderStatus } from "@prisma/client";
import { IoCubeOutline } from "react-icons/io5";
import clsx from "clsx";

interface Props {
  orderId: string;
  currentStatus: OrderStatus;
  isEditable?: boolean;
}

const statusMap: Record<OrderStatus, string> = {
  RECEIVED: "Preparar",
  ON_THE_WAY: "En camino",
  DELIVERED: "Entregado",
};

export const OrderStatusBadge = ({
  orderId,
  currentStatus,
  isEditable = false,
}: Props) => {
  const [status, setStatus] = useState(currentStatus);
  const [isUpdating, setIsUpdating] = useState(false);

  const onStatusChange = async (newStatus: OrderStatus) => {
    if (!isEditable) return;
    setIsUpdating(true);
    setStatus(newStatus);

    const { ok, message } = await updateOrderStatus(orderId, newStatus);

    setIsUpdating(false);
    if (!ok) {
      alert(message || "No se pudo actualizar el estado de envío");
      setStatus(currentStatus); // Revert
    }
  };

  return (
    <div className="relative inline-block min-w-[95px]">
      <div
        className={clsx(
          "flex items-center px-2 py-1 rounded-md border transition-all duration-200",
          isEditable && "cursor-pointer hover:shadow-sm hover:brightness-95",
          isUpdating && "opacity-50 pointer-events-none",
          status === "DELIVERED"
            ? "bg-green-50 border-green-100 text-green-700"
            : status === "ON_THE_WAY"
              ? "bg-blue-50 border-blue-100 text-blue-700"
              : "bg-slate-50 border-slate-200 text-slate-500",
        )}
      >
        {!isEditable && (
          <IoCubeOutline className="mr-1.5 w-3.5 h-3.5 flex-shrink-0" />
        )}

        {isEditable ? (
          <>
            <select
              value={status}
              onChange={(e) => onStatusChange(e.target.value as OrderStatus)}
              className="w-full bg-transparent border-0 p-0 text-[10px] font-bold tracking-wider uppercase focus:ring-0 cursor-pointer appearance-none pr-2 leading-none"
            >
              {Object.entries(statusMap).map(([key, label]) => (
                <option
                  key={key}
                  value={key}
                  className="bg-white text-slate-900 border-0 uppercase"
                >
                  {label}
                </option>
              ))}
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
          <span className="text-[10px] font-bold tracking-wider uppercase leading-none">
            {statusMap[status]}
          </span>
        )}
      </div>
    </div>
  );
};
