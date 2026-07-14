import { OrderStatus } from "@prisma/client";
import { clsx } from "clsx";
import {
  IoCheckmarkCircle,
  IoTimeOutline,
  IoCubeOutline,
  IoGiftOutline,
} from "react-icons/io5";

interface Props {
  status: OrderStatus;
}

const steps = [
  {
    id: "RECEIVED",
    label: "Confirmado",
    subLabel: "PREPARANDO TU PEDIDO",
    icon: IoTimeOutline,
  },
  { id: "ON_THE_WAY", label: "En camino", icon: IoCubeOutline },
  { id: "DELIVERED", label: "Entregado", icon: IoGiftOutline },
];

export const OrderTimeline = ({ status }: Props) => {
  const currentStepIndex = steps.findIndex((step) => step.id === status);

  return (
    <div className="w-full bg-white rounded-md shadow-premium border border-slate-100 p-6 mb-10">
      <h3 className="text-lg font-bold text-slate-800 mb-6">
        Estado del Envío
      </h3>

      <div className="flex flex-col md:flex-row justify-between relative">
        <div className="hidden md:block absolute top-[24px] left-[50px] right-[50px] h-1 bg-slate-100 rounded" />

        <div
          className="hidden md:block absolute top-[24px] left-[50px] h-1 bg-primary-500 rounded transition-all duration-500"
          style={{
            width:
              (currentStepIndex / (steps.length - 1)) * 100 -
              (currentStepIndex === 0 ? 0 : 10) +
              "%",
          }}
        />

        {steps.map((step, index) => {
          const isCompleted = index <= currentStepIndex;
          const isCurrent = index === currentStepIndex;
          const Icon = step.icon;

          return (
            <div
              key={step.id}
              className="relative z-10 flex md:flex-col items-center gap-4 md:gap-2 mb-6 md:mb-0"
            >
              {index !== steps.length - 1 && (
                <div
                  className={clsx(
                    "md:hidden absolute left-5 top-12 bottom-[-24px] w-1 rounded",
                    isCompleted ? "bg-primary-500" : "bg-slate-100",
                  )}
                />
              )}

              <div
                className={clsx(
                  "w-12 h-12 rounded-full flex items-center justify-center border-4 bg-white transition-colors duration-300",
                  isCompleted
                    ? "border-primary-500 text-primary-600"
                    : "border-slate-100 text-slate-400",
                )}
              >
                {isCompleted && !isCurrent ? (
                  <IoCheckmarkCircle
                    size={24}
                    className="text-primary-500 animate-fade-in"
                  />
                ) : (
                  <Icon
                    size={22}
                    className={clsx(
                      "animate-fade-in",
                      isCurrent && "animate-pulse font-bold",
                    )}
                  />
                )}
              </div>

              <div className="flex flex-col md:items-center text-left md:text-center">
                <span
                  className={clsx(
                    "text-sm uppercase tracking-wider font-bold",
                    isCurrent
                      ? "text-primary-700"
                      : isCompleted
                        ? "text-slate-800"
                        : "text-slate-400",
                  )}
                >
                  {step.label}
                </span>

                {step.subLabel && (
                  <span
                    className={clsx(
                      "text-[10px] mt-0.5 tracking-wide",
                      isCurrent
                        ? "text-primary-600/80 font-bold"
                        : "text-slate-500 font-medium",
                    )}
                  >
                    {step.subLabel}
                  </span>
                )}

                {isCurrent && !step.subLabel && (
                  <span className="text-[10px] text-primary-500 font-bold tracking-widest mt-0.5">
                    ESTADO ACTUAL
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
