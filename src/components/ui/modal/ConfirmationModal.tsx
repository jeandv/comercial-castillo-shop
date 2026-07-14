"use client";

import { IoAlertCircleOutline } from "react-icons/io5";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: "danger" | "warning" | "info";
  icon?: React.ReactNode;
}

export const ConfirmationModal = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = "Confirmar",
  cancelText = "Cancelar",
  variant = "danger",
  icon,
}: Props) => {
  if (!isOpen) return null;

  const variantStyles = {
    danger: "bg-red-600 hover:bg-red-700 shadow-red-200",
    warning: "bg-amber-500 hover:bg-amber-600 shadow-amber-200",
    info: "bg-primary-600 hover:bg-primary-700 shadow-primary-200",
  };

  const iconStyles = {
    danger: "text-red-500 bg-red-50",
    warning: "text-amber-500 bg-amber-50",
    info: "text-primary-500 bg-primary-50",
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm animate-fade-in"
        onClick={onClose}
      />

      {/* Modal Content */}
      <div className="relative w-full max-w-md overflow-hidden rounded-md border border-slate-100 bg-white shadow-2xl animate-scale-in">
        <div className="p-8">
          <div className="flex flex-col items-center text-center">
            {/* Icon */}
            <div className={`p-4 rounded-md mb-6 ${iconStyles[variant]}`}>
              {icon || <IoAlertCircleOutline size={48} />}
            </div>

            {/* Text */}
            <h3 className="text-2xl font-black text-slate-900 mb-2 tracking-tight">
              {title}
            </h3>
            <div className="bg-slate-50/80 rounded-md p-6 w-full border border-slate-100/50">
              <p className="text-slate-600 font-medium text-sm break-words whitespace-pre-wrap leading-relaxed">
                {message}
              </p>
            </div>
          </div>

          {/* Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 mt-10">
            <button
              onClick={onClose}
              className="motion-pressable flex-1 rounded-md border border-slate-200 px-6 py-4 font-bold text-slate-600 hover:bg-slate-50"
            >
              {cancelText}
            </button>
            <button
              onClick={() => {
                onConfirm();
                onClose();
              }}
              className={`motion-pressable flex-1 rounded-md px-6 py-4 font-bold text-white shadow-lg ${variantStyles[variant]}`}
            >
              {confirmText}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
