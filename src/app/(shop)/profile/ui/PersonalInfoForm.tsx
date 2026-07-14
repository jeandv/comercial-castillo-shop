"use client";

import {
  IoCheckmarkCircleOutline,
  IoPersonCircleOutline,
} from "react-icons/io5";
import { useProfileForm } from "@/hooks/useProfileForm";

interface Props {
  user: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
}

const roleBadge: Record<string, { label: string; cls: string }> = {
  admin: { label: "Admin", cls: "bg-violet-100 text-violet-700" },
  user: { label: "Usuario", cls: "bg-slate-100  text-slate-600" },
};

export const PersonalInfoForm = ({ user }: Props) => {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    onSubmit,
    successMsg,
    errorMsg,
  } = useProfileForm(user.name, user.id);

  const badge = roleBadge[user.role] ?? roleBadge["user"];

  return (
    <div className="bg-white rounded-md shadow-premium border border-slate-100 p-6 sm:p-8 animate-fade-in">
      {/* Header */}
      <div className="mb-8 border-b border-slate-100 pb-6">
        <div className="flex items-center gap-3 mb-2">
          <IoPersonCircleOutline size={22} className="text-primary-500" />
          <h2 className="text-xl font-bold text-slate-900">Datos Personales</h2>
          <span
            className={`ml-auto px-2.5 py-1 rounded-md text-xs font-bold uppercase tracking-wider ${badge.cls}`}
          >
            {badge.label}
          </span>
        </div>
        <p className="text-sm text-slate-500">
          Actualizá tu nombre para que aparezca en tus pedidos y confirmaciones.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 max-w-xl">
        {/* Nombre */}
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="name"
            className="text-sm font-semibold text-slate-700"
          >
            Nombre Completo
          </label>
          <input
            id="name"
            type="text"
            autoComplete="name"
            {...register("name")}
            className={`p-3 border rounded-md bg-slate-50 focus:bg-white focus:outline-none focus:ring-4 transition-all text-sm ${
              errors.name
                ? "border-red-300 focus:border-red-400 focus:ring-red-50"
                : "border-slate-200 focus:border-primary-300 focus:ring-primary-50"
            }`}
            placeholder="Tu nombre real"
          />
          {errors.name && (
            <span role="alert" className="text-xs text-red-500">
              {errors.name.message}
            </span>
          )}
        </div>

        {/* Email (read-only) */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <label className="text-sm font-semibold text-slate-700">
              Correo Electrónico
            </label>
            <span className="flex items-center gap-1 text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md">
              <IoCheckmarkCircleOutline size={13} />
              Verificado
            </span>
          </div>
          <input
            type="email"
            value={user.email}
            disabled
            className="p-3 border border-slate-200 rounded-md bg-slate-100 text-slate-500 cursor-not-allowed text-sm"
          />
          <p className="text-xs text-slate-400">
            El correo electrónico no puede ser modificado por seguridad.
          </p>
        </div>

        {/* Feedback */}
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

        {/* Submit */}
        <div className="pt-2">
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-6 py-3 bg-primary-600 hover:bg-primary-700 active:scale-[0.98] text-white font-bold rounded-md transition-all shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center min-w-[150px] cursor-pointer"
          >
            {isSubmitting ? (
              <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              "Guardar Cambios"
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
