"use client";

import { useState, useTransition } from "react";
import { IoEyeOutline, IoEyeOffOutline } from "react-icons/io5";
import { updateSectionVisibility } from "@/actions/system-setting/update-section-visibility";
import { useUIStore } from "@/store";

interface Props {
  settingKey: string;
  initialVisible: boolean;
  label: string;
  description?: string;
  children?: React.ReactNode;
}

export const SectionVisibilityToggle = ({
  settingKey,
  initialVisible,
  label,
  description,
  children,
}: Props) => {
  const [isVisible, setIsVisible] = useState(initialVisible);
  const [isPending, startTransition] = useTransition();
  const showNotification = useUIStore((state) => state.showNotification);

  const handleToggle = () => {
    const newValue = !isVisible;
    setIsVisible(newValue);

    startTransition(async () => {
      const result = await updateSectionVisibility(settingKey, newValue);
      if (!result.ok) {
        setIsVisible(!newValue);
        showNotification(result.message ?? "Error al actualizar", "error");
      } else {
        showNotification(
          newValue ? `"${label}" ahora es visible` : `"${label}" está oculto`,
          "success"
        );
      }
    });
  };

  return (
    <div className="mb-6">
      <div className="flex items-center justify-between gap-4 rounded-md border border-slate-200 bg-white px-5 py-4 shadow-sm">
        <div className="flex items-center gap-3">
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-md transition-colors ${
              isVisible
                ? "bg-emerald-50 text-emerald-600"
                : "bg-slate-100 text-slate-400"
            }`}
          >
            {isVisible ? (
              <IoEyeOutline size={18} />
            ) : (
              <IoEyeOffOutline size={18} />
            )}
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900">{label}</p>
            {description && (
              <p className="text-xs text-slate-500 mt-0.5">{description}</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <span
            className={`text-xs font-medium ${
              isVisible ? "text-emerald-600" : "text-slate-400"
            }`}
          >
            {isVisible ? "Visible" : "Oculto"}
          </span>

          <button
            onClick={handleToggle}
            disabled={isPending}
            role="switch"
            aria-checked={isVisible}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed ${
              isVisible ? "bg-emerald-500" : "bg-slate-300"
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                isVisible ? "translate-x-5" : "translate-x-0"
              }`}
            />
          </button>
        </div>
      </div>

      {children && !isVisible && (
        <div className="mt-2 rounded-md border border-dashed border-slate-200 bg-slate-50 px-5 py-4 text-center">
          <p className="text-sm text-slate-400">
            Esta sección está oculta al público. Activá el toggle para editar su contenido.
          </p>
        </div>
      )}

      {children && isVisible && (
        <div className="mt-4">{children}</div>
      )}
    </div>
  );
};
