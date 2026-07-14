"use client";

import { useMemo, useState } from "react";
import clsx from "clsx";
import {
  IoCallOutline,
  IoDocumentTextOutline,
  IoKeypadOutline,
  IoPhonePortraitOutline,
} from "react-icons/io5";

import { C2P_BANKS } from "@/lib/payments/c2p/banks";
import { bolivarFormat } from "@/utils";

interface C2PFormValue {
  bankCode: string;
  phone: string;
  documentType: "V" | "E" | "J" | "P";
  documentId: string;
  otp: string;
}

interface Props {
  amountBs: number | null;
  isSubmitting: boolean;
  isDisabled: boolean;
  onSubmit: (value: C2PFormValue) => void;
}

const defaultForm: C2PFormValue = {
  bankCode: C2P_BANKS[0]?.code ?? "",
  phone: "",
  documentType: "V",
  documentId: "",
  otp: "",
};

export const C2PPaymentPanel = ({
  amountBs,
  isSubmitting,
  isDisabled,
  onSubmit,
}: Props) => {
  const [form, setForm] = useState<C2PFormValue>(defaultForm);
  const selectedBank = useMemo(
    () => C2P_BANKS.find((bank) => bank.code === form.bankCode) ?? C2P_BANKS[0],
    [form.bankCode],
  );

  const canSubmit =
    !isDisabled &&
    !isSubmitting &&
    Boolean(amountBs) &&
    form.bankCode &&
    form.phone.trim().length >= 11 &&
    form.documentId.trim().length >= 5 &&
    form.otp.trim().length >= 4;

  return (
    <div className="animate-scale-in space-y-4">
      <div className="rounded-md border border-emerald-200 bg-emerald-50 p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.14em] text-emerald-700">
              Total a pagar en bolívares
            </p>
            <p className="mt-1 text-2xl font-black text-emerald-950">
              {amountBs ? bolivarFormat(amountBs) : "Tasa no disponible"}
            </p>
          </div>
          <span className="rounded-md bg-white px-3 py-2 text-xs font-black text-emerald-700 shadow-sm">
            C2P Comercio a Persona
          </span>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="sm:col-span-2">
          <span className="mb-1 block text-xs font-black uppercase tracking-[0.12em] text-slate-500">
            Banco afiliado
          </span>
          <select
            value={form.bankCode}
            onChange={(event) => {
              const bankCode = event.currentTarget.value;

              setForm((current) => ({
                ...current,
                bankCode,
              }));
            }}
            disabled={isSubmitting}
            className="w-full rounded-md border border-slate-200 bg-white px-3 py-3 text-sm font-bold text-slate-900 outline-none transition-[border-color,box-shadow] duration-150 ease-[var(--ease-out-emil)] focus:border-primary-400 focus:ring-4 focus:ring-primary-50 disabled:opacity-60"
          >
            {C2P_BANKS.map((bank) => (
              <option key={bank.code} value={bank.code}>
                {bank.shortName}
              </option>
            ))}
          </select>
        </label>

        <Field
          icon={IoPhonePortraitOutline}
          label="Teléfono Pago Móvil"
          value={form.phone}
          placeholder="04121234567"
          inputMode="numeric"
          maxLength={11}
          onChange={(value) =>
            setForm((current) => ({
              ...current,
              phone: value.replace(/\D/g, "").slice(0, 11),
            }))
          }
        />

        <label>
          <span className="mb-1 block text-xs font-black uppercase tracking-[0.12em] text-slate-500">
            Documento
          </span>
          <div className="flex rounded-md border border-slate-200 bg-white transition-[border-color,box-shadow] duration-150 ease-[var(--ease-out-emil)] focus-within:border-primary-400 focus-within:ring-4 focus-within:ring-primary-50">
            <select
              value={form.documentType}
              onChange={(event) => {
                const documentType = event.currentTarget
                  .value as C2PFormValue["documentType"];

                setForm((current) => ({
                  ...current,
                  documentType,
                }));
              }}
              disabled={isSubmitting}
              className="w-20 rounded-l-md border-0 bg-slate-50 px-3 py-3 text-sm font-black text-slate-700 outline-none disabled:opacity-60"
            >
              <option value="V">V</option>
              <option value="E">E</option>
              <option value="J">J</option>
              <option value="P">P</option>
            </select>
            <div className="flex min-w-0 flex-1 items-center gap-2 px-3">
              <IoDocumentTextOutline className="h-4 w-4 shrink-0 text-slate-400" />
              <input
                value={form.documentId}
                onChange={(event) => {
                  const documentId = event.currentTarget.value
                    .replace(/\D/g, "")
                    .slice(0, 10);

                  setForm((current) => ({
                    ...current,
                    documentId,
                  }));
                }}
                placeholder="12345678"
                inputMode="numeric"
                disabled={isSubmitting}
                className="min-w-0 flex-1 border-0 bg-transparent py-3 text-sm font-bold text-slate-900 outline-none placeholder:text-slate-300 disabled:opacity-60"
              />
            </div>
          </div>
        </label>

        <Field
          icon={IoKeypadOutline}
          label="Clave C2P"
          value={form.otp}
          placeholder="000000"
          inputMode="numeric"
          maxLength={12}
          onChange={(value) =>
            setForm((current) => ({
              ...current,
              otp: value.replace(/\D/g, "").slice(0, 12),
            }))
          }
        />
      </div>

      {selectedBank && (
        <div className="rounded-md border border-slate-200 bg-slate-50 p-4">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 rounded-md bg-white p-2 text-primary-600 shadow-sm">
              <IoCallOutline className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-black text-slate-900">
                Como pedir tu clave C2P en {selectedBank.shortName}
              </p>
              <p className="mt-1 text-sm leading-6 text-slate-600">
                {selectedBank.help}
              </p>
              {selectedBank.sourceUrl && (
                <a
                  href={selectedBank.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2 inline-flex text-xs font-black text-primary-600 hover:underline"
                >
                  Ver referencia bancaria
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => onSubmit(form)}
        disabled={!canSubmit}
        className={clsx(
          "motion-pressable w-full rounded-md px-6 py-3.5 text-sm font-black text-white",
          canSubmit
            ? "bg-slate-900 hover:bg-slate-800"
            : "cursor-not-allowed bg-slate-300",
        )}
      >
        {isSubmitting
          ? "Procesando Pago Móvil C2P..."
          : "Pagar con Pago Móvil C2P"}
      </button>

      <p className="text-xs leading-5 text-slate-400">
        En modo prueba, usa la clave C2P 000000. En producción, la clave es de
        un solo uso y la emite el banco del cliente.
      </p>
    </div>
  );
};

const Field = ({
  icon: Icon,
  label,
  value,
  placeholder,
  inputMode,
  maxLength,
  onChange,
}: {
  icon: typeof IoPhonePortraitOutline;
  label: string;
  value: string;
  placeholder: string;
  inputMode: "numeric" | "text";
  maxLength: number;
  onChange: (value: string) => void;
}) => (
  <label>
    <span className="mb-1 block text-xs font-black uppercase tracking-[0.12em] text-slate-500">
      {label}
    </span>
    <div className="flex items-center gap-2 rounded-md border border-slate-200 bg-white px-3 transition-[border-color,box-shadow] duration-150 ease-[var(--ease-out-emil)] focus-within:border-primary-400 focus-within:ring-4 focus-within:ring-primary-50">
      <Icon className="h-4 w-4 shrink-0 text-slate-400" />
      <input
        value={value}
        onChange={(event) => {
          const nextValue = event.currentTarget.value;
          onChange(nextValue);
        }}
        placeholder={placeholder}
        inputMode={inputMode}
        maxLength={maxLength}
        className="min-w-0 flex-1 border-0 bg-transparent py-3 text-sm font-bold text-slate-900 outline-none placeholder:text-slate-300"
      />
    </div>
  </label>
);
