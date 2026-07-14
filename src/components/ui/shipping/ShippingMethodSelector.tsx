"use client";

import clsx from "clsx";
import {
  IoCarOutline,
  IoStorefrontOutline,
  IoBusinessOutline,
  IoCheckmarkCircle,
} from "react-icons/io5";

type ShippingMethod = "DELIVERY" | "PICKUP" | "MRW_OFFICE";

interface Props {
  selected: ShippingMethod;
  onSelect: (method: ShippingMethod) => void;
  isSaving?: boolean;
  isSuccess?: boolean;
}

export const ShippingMethodSelector = ({
  selected,
  onSelect,
  isSaving,
  isSuccess,
}: Props) => {
  const methods = [
    {
      id: "DELIVERY",
      title: "Delivery",
      description: "Envío a domicilio",
      icon: <IoCarOutline className="w-6 h-6" />,
    },
    {
      id: "PICKUP",
      title: "Retiro en Tienda",
      description: "Busca tu pedido",
      icon: <IoStorefrontOutline className="w-6 h-6" />,
    },
    {
      id: "MRW_OFFICE",
      title: "Agencia MRW",
      description: "Envío a sucursal",
      icon: <IoBusinessOutline className="w-6 h-6" />,
    },
  ] as const;

  const selectedTitle = methods.find((m) => m.id === selected)?.title || "";

  return (
    <div className="flex flex-col mb-6">
      <div className="flex items-center gap-3 mb-3">
        <span className="text-sm font-medium text-slate-700">
          Método de Envío
        </span>

        {isSaving && (
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5 animate-pulse">
            <span className="w-3 h-3 border-2 border-slate-300 border-t-slate-500 rounded-full animate-spin" />
            Guardando...
          </span>
        )}

        {!isSaving && isSuccess && (
          <span className="text-[11px] font-bold text-emerald-600 uppercase tracking-wider flex items-center gap-1 animate-fade-in">
            <IoCheckmarkCircle className="w-4 h-4" />
            Guardado: {selectedTitle}
          </span>
        )}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {methods.map((method) => {
          const isSelected = selected === method.id;
          return (
            <button
              key={method.id}
              type="button"
              onClick={() => onSelect(method.id as ShippingMethod)}
              className={clsx(
                "motion-card relative flex flex-col items-start rounded-md border p-4 text-left outline-none active:scale-[0.98] group",
                {
                  "border-primary-500 bg-primary-50 ring-1 ring-primary-500 shadow-sm":
                    isSelected,
                  "border-slate-200 bg-white hover:border-primary-300 hover:bg-slate-50 hover:shadow-sm":
                    !isSelected,
                },
              )}
            >
              <div
                className={clsx(
                  "flex items-center justify-center w-10 h-10 rounded-full mb-3 transition-colors",
                  {
                    "bg-primary-100 text-primary-700": isSelected,
                    "bg-slate-100 text-slate-500 group-hover:bg-primary-50 group-hover:text-primary-600":
                      !isSelected,
                  },
                )}
              >
                {method.icon}
              </div>
              <span
                className={clsx("font-semibold text-sm transition-colors", {
                  "text-primary-900": isSelected,
                  "text-slate-700": !isSelected,
                })}
              >
                {method.title}
              </span>
              <span
                className={clsx("text-xs mt-1 transition-colors", {
                  "text-primary-700": isSelected,
                  "text-slate-500": !isSelected,
                })}
              >
                {method.description}
              </span>

              <div
                className={clsx(
                  "absolute right-4 top-4 transition-[opacity,transform] duration-150 ease-[var(--ease-out-emil)]",
                  {
                    "opacity-100 scale-100": isSelected,
                    "opacity-0 scale-95": !isSelected,
                  },
                )}
              >
                <IoCheckmarkCircle className="w-5 h-5 text-primary-600" />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
