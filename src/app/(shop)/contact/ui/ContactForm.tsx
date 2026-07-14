"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { IoSendOutline } from "react-icons/io5";

import { submitContactForm } from "@/actions";
import { contactFormSchema, type ContactFormData } from "@/lib/schemas/legal.schema";

export const ContactForm = () => {
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormData>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: {
      name: "",
      phone: "",
      email: "",
      message: "",
      website: "",
    },
  });

  const onSubmit = async (data: ContactFormData) => {
    setStatus(null);
    const result = await submitContactForm(data);
    setStatus({ ok: result.ok, message: result.message });
    if (result.ok) reset();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="rounded-md border border-slate-100 bg-white p-6 shadow-premium space-y-5">
      <div className="grid gap-5 md:grid-cols-2">
        <Field label="Nombre completo" error={errors.name?.message}>
          <input className="admin-input" autoComplete="name" {...register("name")} />
        </Field>
        <Field label="Número de teléfono" error={errors.phone?.message}>
          <input className="admin-input" autoComplete="tel" {...register("phone")} />
        </Field>
      </div>
      <Field label="Correo" error={errors.email?.message}>
        <input type="email" className="admin-input" autoComplete="email" {...register("email")} />
      </Field>
      <Field label="Mensaje" error={errors.message?.message}>
        <textarea rows={7} className="admin-input" {...register("message")} />
      </Field>

      <input tabIndex={-1} autoComplete="off" className="hidden" {...register("website")} />

      {status && (
        <p
          role="status"
          className={`rounded-md border px-4 py-3 text-sm font-bold ${
            status.ok
              ? "border-green-100 bg-green-50 text-green-700"
              : "border-red-100 bg-red-50 text-red-700"
          }`}
        >
          {status.message}
        </p>
      )}

      <button type="submit" disabled={isSubmitting} className="btn-primary inline-flex items-center">
        <IoSendOutline className="mr-2 h-5 w-5" />
        {isSubmitting ? "Enviando..." : "Enviar mensaje"}
      </button>
    </form>
  );
};

const Field = ({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) => (
  <label className="block space-y-2">
    <span className="text-xs font-bold uppercase tracking-widest text-slate-400">{label}</span>
    {children}
    {error && <span className="block text-xs font-bold text-red-600">{error}</span>}
  </label>
);
