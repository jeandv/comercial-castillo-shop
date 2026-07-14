"use client";

import { useState, useTransition } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  IoCheckmarkCircleOutline,
  IoRefreshOutline,
  IoSwapHorizontalOutline,
  IoAlertCircleOutline,
  IoEyeOffOutline,
  IoEyeOutline,
} from "react-icons/io5";
import clsx from "clsx";

import { updateExchangeRateSettings } from "@/actions";
import type {
  ExchangeRateDisplayState,
  ExchangeRateMode,
  ExchangeRateQuote,
} from "@/interfaces";
import { bolivarFormat } from "@/utils";
import { resetExchangeRateCache } from "@/hooks/useExchangeRate";
import { ConfirmationModal } from "@/components/ui/modal/ConfirmationModal";
import { queryKeys } from "@/lib/query/query-keys";

interface Props {
  initialState: ExchangeRateDisplayState;
  previewQuotes: Record<ExchangeRateMode, ExchangeRateQuote | null>;
}

const modes: {
  value: ExchangeRateMode;
  label: string;
  description: string;
}[] = [
  {
    value: "BCV_USD",
    label: "BCV Dólar",
    description: "Referencia oficial USD del BCV",
  },
  {
    value: "BCV_EUR",
    label: "BCV Euro",
    description: "Referencia oficial EUR del BCV",
  },
  {
    value: "PARALLEL_USD",
    label: "Paralelo",
    description: "Referencia paralela USD",
  },
];

export const ExchangeRateSettingsForm = ({
  initialState,
  previewQuotes,
}: Props) => {
  const queryClient = useQueryClient();
  const [showBolivares, setShowBolivares] = useState(
    initialState.settings.showBolivares,
  );
  const [mode, setMode] = useState<ExchangeRateMode>(
    initialState.settings.mode,
  );
  const [message, setMessage] = useState("");
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const selectedQuote = previewQuotes[mode];
  const savedQuote = initialState.quote;
  const hasPendingChanges =
    showBolivares !== initialState.settings.showBolivares ||
    mode !== initialState.settings.mode;

  const onConfirmSave = () => {
    setMessage("");

    startTransition(async () => {
      const response = await updateExchangeRateSettings({
        showBolivares,
        mode,
      });

      setMessage(response.message);

      if (response.ok) {
        resetExchangeRateCache();
        queryClient.invalidateQueries({ queryKey: queryKeys.exchangeRate.settings });
        window.dispatchEvent(new Event("exchange-rate-settings-changed"));
      }
    });
  };

  return (
    <>
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-6">
      <section className="bg-white rounded-md shadow-premium border border-slate-100 p-6 sm:p-8 space-y-6">
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-5">
          <div>
            <h2 className="text-xl font-black text-slate-900">
              Visibilidad de bolívares
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Controla si los clientes ven la referencia en Bs. junto al precio
              en dólares. Los cálculos reales de compra siguen en USD.
            </p>
            <div
              className={clsx(
                "mt-3 inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-xs font-black uppercase tracking-wider",
                showBolivares
                  ? "bg-emerald-50 text-emerald-700 border border-emerald-100"
                  : "bg-slate-100 text-slate-500 border border-slate-200",
              )}
            >
              {showBolivares ? (
                <IoEyeOutline className="h-4 w-4" />
              ) : (
                <IoEyeOffOutline className="h-4 w-4" />
              )}
              {showBolivares
                ? "Vista en Bs. activada"
                : "Vista en Bs. desactivada"}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowBolivares((value) => !value)}
            className={clsx(
              "relative h-8 w-14 shrink-0 rounded-full border transition-colors focus:outline-none focus:ring-4 focus:ring-primary-100",
              showBolivares
                ? "bg-emerald-500 border-emerald-500"
                : "bg-slate-200 border-slate-200",
            )}
            aria-label="Activar o desactivar bolívares"
            aria-pressed={showBolivares}
          >
            <span
              className={clsx(
                "absolute left-1 top-1 h-6 w-6 rounded-full bg-white shadow-md transition-transform",
                showBolivares ? "translate-x-6" : "translate-x-0",
              )}
            />
          </button>
        </div>

        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm font-black uppercase tracking-widest text-slate-400">
            <IoSwapHorizontalOutline className="h-5 w-5" />
            Tasa de referencia que vera la tienda
          </div>
          <p className="text-sm leading-6 text-slate-500">
            Elige la tasa que se usara para convertir cada precio USD a una
            referencia en bolívares. Este cambio afecta cards, carrito,
            checkout, órdenes, correos y mensajes de WhatsApp.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {modes.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setMode(option.value)}
                className={clsx(
                  "rounded-md border p-4 text-left transition-all",
                  mode === option.value
                    ? "border-primary-300 bg-primary-50 ring-4 ring-primary-50"
                    : "border-slate-200 bg-white hover:border-primary-100",
                )}
              >
                <span className="block text-sm font-black text-slate-900">
                  {option.label}
                </span>
                <span className="mt-1 block text-xs leading-5 text-slate-500">
                  {option.description}
                </span>
                <span className="mt-3 block text-sm font-black text-emerald-700">
                  {previewQuotes[option.value]
                    ? bolivarFormat(previewQuotes[option.value]!.rate)
                    : "No disponible"}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-md border border-slate-200 bg-slate-50 p-5">
          <p className="text-xs font-black uppercase tracking-widest text-slate-400">
            Preview antes de guardar
          </p>
          <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h3 className="text-lg font-black text-slate-900">
                {showBolivares
                  ? selectedQuote?.label ?? "Tasa no disponible"
                  : "Los Bs. no se mostraran"}
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                {showBolivares
                  ? selectedQuote
                    ? `Ejemplo: $10.00 se mostrará como ${bolivarFormat(
                        selectedQuote.rate * 10,
                      )}.`
                    : "Si guardas con esta tasa no disponible, la tienda ocultará Bs. hasta que DolarAPI responda."
                  : "La tienda, correos y WhatsApp mantendrán solo los montos en USD."}
              </p>
            </div>
            {showBolivares && selectedQuote && (
              <div className="text-left sm:text-right">
                <p className="text-3xl font-black text-emerald-700">
                  {bolivarFormat(selectedQuote.rate)}
                </p>
                <p className="mt-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Actualizado {new Date(selectedQuote.fetchedAt).toLocaleString("es-VE")}
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => setIsConfirmOpen(true)}
            disabled={isPending || !hasPendingChanges}
            className="btn-primary inline-flex items-center justify-center gap-2 px-6"
          >
            {isPending ? (
              <>
                <IoRefreshOutline className="h-5 w-5 animate-spin" />
                Guardando...
              </>
            ) : (
              <>
                <IoCheckmarkCircleOutline className="h-5 w-5" />
                Quiero cambiar la tasa en toda la tienda
              </>
            )}
          </button>

          {message && (
            <p className="text-sm font-bold text-emerald-700">{message}</p>
          )}
          {!hasPendingChanges && !message && (
            <p className="text-sm font-bold text-slate-400">
              No hay cambios pendientes por guardar.
            </p>
          )}
        </div>
      </section>

      <aside className="bg-white rounded-md shadow-premium border border-slate-100 p-6 h-fit space-y-5">
        <div>
          <p className="text-xs font-black uppercase tracking-widest text-slate-400">
            Estado actual
          </p>
          <h3 className="mt-2 text-2xl font-black text-slate-900">
            {initialState.settings.showBolivares
              ? savedQuote?.label ?? "Tasa no disponible"
              : "Vista en Bs. desactivada"}
          </h3>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            Esta es la configuración guardada que usa la tienda ahora mismo.
          </p>
        </div>

        <div
          className={clsx(
            "rounded-md border p-4",
            initialState.settings.showBolivares
              ? "border-emerald-100 bg-emerald-50"
              : "border-slate-200 bg-slate-50",
          )}
        >
          <p
            className={clsx(
              "text-xs font-black uppercase tracking-widest",
              initialState.settings.showBolivares
                ? "text-emerald-700"
                : "text-slate-500",
            )}
          >
            Estado de visualización
          </p>
          <p className="mt-1 text-lg font-black text-slate-900">
            {initialState.settings.showBolivares
              ? "Los clientes ven USD + Bs."
              : "Los clientes solo ven USD"}
          </p>
        </div>

        {savedQuote ? (
          <div className="space-y-3">
            <div className="rounded-md bg-emerald-50 border border-emerald-100 p-4">
              <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
                Tasa
              </p>
              <p className="mt-1 text-3xl font-black text-emerald-800">
                {bolivarFormat(savedQuote.rate)}
              </p>
            </div>
            <p className="text-xs leading-5 text-slate-500">
              Actualizado el{" "}
              {new Date(savedQuote.fetchedAt).toLocaleString("es-VE")}.
              Si la API falla, la tienda oculta los montos en Bs.
            </p>
          </div>
        ) : (
          <p className="text-sm leading-6 text-slate-500">
            Los montos en Bs. no se están mostrando porque están desactivados o
            porque no se pudo obtener la tasa.
          </p>
        )}
      </aside>
    </div>
    <ConfirmationModal
      isOpen={isConfirmOpen}
      onClose={() => setIsConfirmOpen(false)}
      onConfirm={onConfirmSave}
      title="Confirmar cambio de tasa"
      message={`Vas a cambiar la referencia de bolívares para toda la tienda.\n\nNueva configuración: ${
        showBolivares
          ? `${selectedQuote?.label ?? "tasa no disponible"} ${
              selectedQuote ? bolivarFormat(selectedQuote.rate) : ""
            }`
          : "ocultar bolívares"
      }.\n\nEsto actualizará productos, carrito, checkout, órdenes, correos y mensajes de WhatsApp. Los precios base seguirán guardados en USD.`}
      confirmText="Sí, aplicar en toda la tienda"
      cancelText="Revisar antes de guardar"
      variant="warning"
      icon={<IoAlertCircleOutline size={48} />}
    />
    </>
  );
};
