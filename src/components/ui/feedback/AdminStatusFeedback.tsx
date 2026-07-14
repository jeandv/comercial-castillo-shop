"use client";

import { useUIStore } from "@/store";
import { IoCheckmarkOutline, IoAlertCircleOutline } from "react-icons/io5";
import clsx from "clsx";

export const AdminStatusFeedback = () => {
  const status = useUIStore((state) => state.adminProcessStatus);

  if (status === "idle") return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 animate-slide-up">
      <div
        className={clsx(
          "flex items-center gap-3 px-4 py-3 rounded-md shadow-premium border backdrop-blur-md transition-all duration-500",
          status === "loading" && "bg-white/80 border-slate-200 text-slate-600",
          status === "success" &&
            "bg-green-50/90 border-green-200 text-green-600 scale-105",
          status === "error" && "bg-red-50/90 border-red-200 text-red-600",
        )}
      >
        <div className="relative flex items-center justify-center">
          {status === "loading" && (
            <div className="w-5 h-5 border-2 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
          )}

          {status === "success" && (
            <div className="bg-green-100 rounded-full p-1 animate-bounce">
              <IoCheckmarkOutline size={20} />
            </div>
          )}

          {status === "error" && (
            <div className="bg-red-100 rounded-full p-1">
              <IoAlertCircleOutline size={20} />
            </div>
          )}
        </div>

        <span className="text-xs font-bold uppercase tracking-widest">
          {status === "loading" && "Procesando..."}
          {status === "success" && "¡Guardado!"}
          {status === "error" && "Error"}
        </span>
      </div>
    </div>
  );
};
