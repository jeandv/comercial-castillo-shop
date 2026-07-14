"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { updateUserPassword } from "@/actions";
import {
  IoEyeOutline,
  IoEyeOffOutline,
  IoShieldCheckmarkOutline,
} from "react-icons/io5";

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, "La contraseña actual es requerida"),
    newPassword: z
      .string()
      .min(8, "Mínimo 8 caracteres")
      .regex(/[A-Z]/, "Debe incluir al menos una mayúscula")
      .regex(/[0-9]/, "Debe incluir al menos un número"),
    confirmPassword: z.string().min(1, "Confirmá tu contraseña"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Las contraseñas no coinciden",
    path: ["confirmPassword"],
  });

type PasswordFormData = z.infer<typeof passwordSchema>;

interface Props {
  user: { id: string; name: string; email: string; role: string };
}

export const SecurityForm = ({ user }: Props) => {
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<PasswordFormData>({
    resolver: zodResolver(passwordSchema),
    mode: "onBlur",
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const newPasswordValue = watch("newPassword", "");

  // Strength helpers
  const strength = {
    length: newPasswordValue.length >= 8,
    uppercase: /[A-Z]/.test(newPasswordValue),
    number: /[0-9]/.test(newPasswordValue),
  };
  const strengthCount = Object.values(strength).filter(Boolean).length;
  const strengthLabel =
    strengthCount === 0
      ? ""
      : strengthCount === 1
        ? "Débil"
        : strengthCount === 2
          ? "Moderada"
          : "Fuerte";
  const strengthColor =
    strengthCount === 1
      ? "bg-red-400"
      : strengthCount === 2
        ? "bg-amber-400"
        : "bg-emerald-400";

  const onSubmit = async (data: PasswordFormData) => {
    setSuccessMsg("");
    setErrorMsg("");
    const resp = await updateUserPassword(
      user.id,
      data.currentPassword,
      data.newPassword,
    );
    if (resp.ok) {
      setSuccessMsg(resp.message);
      reset();
    } else {
      setErrorMsg(resp.message);
    }
  };

  const inputBase =
    "w-full p-3 pr-11 border border-slate-200 rounded-md bg-slate-50 focus:bg-white focus:outline-none focus:ring-4 focus:ring-primary-50 focus:border-primary-300 transition-all";
  const errorInput = "border-red-300 focus:border-red-400 focus:ring-red-50";

  return (
    <div className="bg-white rounded-md shadow-premium border border-slate-100 p-6 sm:p-8 animate-fade-in">
      <div className="mb-8 border-b border-slate-100 pb-6">
        <h2 className="text-xl font-bold text-slate-900 mb-2 flex items-center gap-2">
          <IoShieldCheckmarkOutline className="text-primary-500" size={22} />
          Seguridad
        </h2>
        <p className="text-sm text-slate-500">
          Mantené tu cuenta segura actualizando tu contraseña regularmente.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 max-w-xl">
        {/* Contraseña Actual */}
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="currentPassword"
            className="text-sm font-semibold text-slate-700"
          >
            Contraseña actual
          </label>
          <div className="relative">
            <input
              id="currentPassword"
              type={showCurrent ? "text" : "password"}
              {...register("currentPassword")}
              className={`${inputBase} ${errors.currentPassword ? errorInput : ""}`}
              autoComplete="current-password"
            />
            <button
              type="button"
              onClick={() => setShowCurrent(!showCurrent)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
              tabIndex={-1}
              aria-label={
                showCurrent ? "Ocultar contraseña" : "Mostrar contraseña"
              }
            >
              {showCurrent ? (
                <IoEyeOffOutline size={18} />
              ) : (
                <IoEyeOutline size={18} />
              )}
            </button>
          </div>
          {errors.currentPassword && (
            <span role="alert" className="text-xs text-red-500">
              {errors.currentPassword.message}
            </span>
          )}
        </div>

        {/* Nueva Contraseña */}
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="newPassword"
            className="text-sm font-semibold text-slate-700"
          >
            Nueva contraseña
          </label>
          <div className="relative">
            <input
              id="newPassword"
              type={showNew ? "text" : "password"}
              {...register("newPassword")}
              className={`${inputBase} ${errors.newPassword ? errorInput : ""}`}
              autoComplete="new-password"
            />
            <button
              type="button"
              onClick={() => setShowNew(!showNew)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
              tabIndex={-1}
              aria-label={showNew ? "Ocultar contraseña" : "Mostrar contraseña"}
            >
              {showNew ? (
                <IoEyeOffOutline size={18} />
              ) : (
                <IoEyeOutline size={18} />
              )}
            </button>
          </div>
          {/* Strength meter */}
          {newPasswordValue.length > 0 && (
            <div className="space-y-1.5 mt-1">
              <div className="flex gap-1">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className={`h-1 flex-1 rounded-full transition-all duration-300 ${
                      i < strengthCount ? strengthColor : "bg-slate-200"
                    }`}
                  />
                ))}
              </div>
              {strengthLabel && (
                <p
                  className={`text-xs font-medium ${
                    strengthCount === 1
                      ? "text-red-500"
                      : strengthCount === 2
                        ? "text-amber-500"
                        : "text-emerald-600"
                  }`}
                >
                  Seguridad: {strengthLabel}
                </p>
              )}
              <ul className="text-xs text-slate-500 space-y-0.5">
                <li className={strength.length ? "text-emerald-600" : ""}>
                  {strength.length ? "✓" : "○"} Mínimo 8 caracteres
                </li>
                <li className={strength.uppercase ? "text-emerald-600" : ""}>
                  {strength.uppercase ? "✓" : "○"} Al menos una mayúscula
                </li>
                <li className={strength.number ? "text-emerald-600" : ""}>
                  {strength.number ? "✓" : "○"} Al menos un número
                </li>
              </ul>
            </div>
          )}
          {errors.newPassword && (
            <span role="alert" className="text-xs text-red-500">
              {errors.newPassword.message}
            </span>
          )}
        </div>

        {/* Confirmar Contraseña */}
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="confirmPassword"
            className="text-sm font-semibold text-slate-700"
          >
            Confirmar nueva contraseña
          </label>
          <div className="relative">
            <input
              id="confirmPassword"
              type={showConfirm ? "text" : "password"}
              {...register("confirmPassword")}
              className={`${inputBase} ${errors.confirmPassword ? errorInput : ""}`}
              autoComplete="new-password"
            />
            <button
              type="button"
              onClick={() => setShowConfirm(!showConfirm)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
              tabIndex={-1}
              aria-label={
                showConfirm ? "Ocultar contraseña" : "Mostrar contraseña"
              }
            >
              {showConfirm ? (
                <IoEyeOffOutline size={18} />
              ) : (
                <IoEyeOutline size={18} />
              )}
            </button>
          </div>
          {errors.confirmPassword && (
            <span role="alert" className="text-xs text-red-500">
              {errors.confirmPassword.message}
            </span>
          )}
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="p-3 rounded-md bg-red-50 text-red-600 text-sm font-medium border border-red-100"
          >
            {errorMsg}
          </div>
        )}
        {successMsg && (
          <div
            role="status"
            className="p-3 rounded-md bg-emerald-50 text-emerald-700 text-sm font-medium border border-emerald-100"
          >
            {successMsg}
          </div>
        )}

        <div className="pt-2">
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-6 py-3 bg-primary-600 hover:bg-primary-700 active:scale-[0.98] text-white font-bold rounded-md transition-all shadow-md hover:shadow-lg disabled:opacity-50 flex items-center justify-center min-w-[160px] cursor-pointer"
          >
            {isSubmitting ? (
              <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              "Cambiar contraseña"
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
