"use client";

import clsx from "clsx";

import type { Address, Country } from "@/interfaces";
import { useAddressForm } from "@/hooks/useAddressForm";
import { ShippingMethodSelector } from "@/components/ui/shipping/ShippingMethodSelector";
import { useAddressStore } from "@/store";
import dynamic from "next/dynamic";

const MapLocationPicker = dynamic(
  () =>
    import("@/components/ui/map/MapLocationPicker").then(
      (mod) => mod.MapLocationPicker,
    ),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-[300px] bg-slate-100 animate-pulse rounded-md" />
    ),
  },
);

const FIELD_CLASS =
  "rounded-md border border-slate-200 bg-slate-50 p-3 outline-none transition-[background-color,border-color,box-shadow] duration-150 ease-[var(--ease-out-emil)] focus:border-primary-300 focus:bg-white focus:ring-4 focus:ring-primary-50";

interface Props {
  countries: Country[];
  userStoredAddress?: Partial<Address>;
}

export const AddressForm = ({ countries, userStoredAddress = {} }: Props) => {
  const {
    register,
    handleSubmit,
    formState: { isValid, errors },
    onSubmit,
    watch,
    setValue,
    saveToDB,
    isSaving,
    successMsg,
    errorMsg,
  } = useAddressForm(userStoredAddress);

  const selectedShippingMethod = watch("shippingMethod") || "DELIVERY";

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="grid grid-cols-1 gap-2 sm:gap-5 sm:grid-cols-2"
    >
      <div className="col-span-1 sm:col-span-2">
        <ShippingMethodSelector
          selected={selectedShippingMethod as any}
          isSaving={isSaving}
          isSuccess={!!successMsg}
          onSelect={async (method) => {
            setValue("shippingMethod", method, { shouldValidate: true });
            useAddressStore.getState().setAddress({
              ...useAddressStore.getState().address,
              shippingMethod: method,
            });
            await saveToDB();
          }}
        />
      </div>
      <div className="flex flex-col mb-2">
        <span>Nombres</span>
        <input
          type="text"
          className={FIELD_CLASS}
          {...register("firstName")}
        />
        {errors.firstName && (
          <span className="text-red-500 text-xs mt-1">
            {errors.firstName.message}
          </span>
        )}
      </div>

      <div className="flex flex-col mb-2">
        <span>Apellidos</span>
        <input
          type="text"
          className={FIELD_CLASS}
          {...register("lastName")}
        />
        {errors.lastName && (
          <span className="text-red-500 text-xs mt-1">
            {errors.lastName.message}
          </span>
        )}
      </div>

      <div className="flex flex-col mb-2">
        <span>Cédula</span>
        <input
          type="text"
          className={FIELD_CLASS}
          {...register("cedula")}
          onInput={(e) => {
            e.currentTarget.value = e.currentTarget.value.replace(
              /[^0-9]/g,
              "",
            );
          }}
        />
        {errors.cedula && (
          <span className="text-red-500 text-xs mt-1">
            {errors.cedula.message}
          </span>
        )}
      </div>

      <div className="flex flex-col mb-2">
        <span>Dirección</span>
        <input
          type="text"
          className={FIELD_CLASS}
          {...register("address")}
        />
        {errors.address && (
          <span className="text-red-500 text-xs mt-1">
            {errors.address.message}
          </span>
        )}
      </div>

      <div className="flex flex-col mb-2">
        <span>Punto de referencia  (opcional)</span>
        <input
          type="text"
          className={FIELD_CLASS}
          {...register("address2")}
        />
      </div>

      {/* Mapa Exacto (Solo Delivery) */}
      <div
        className={clsx(
          "flex flex-col sm:col-span-2 mb-2 transition-[opacity] duration-200 ease-[var(--ease-out-emil)]",
          {
            "opacity-100 h-auto": selectedShippingMethod === "DELIVERY",
            "opacity-50 hidden": selectedShippingMethod !== "DELIVERY",
          },
        )}
      >
        <span>
          Ubicación Exacta{" "}
          <span className="text-slate-400 font-normal text-xs">
            (Opcional - Ayuda al repartidor)
          </span>
        </span>
        <p className="text-xs text-slate-500 mb-2">
          Mueve el mapa o haz clic para colocar el marcador en tu ubicación
          exacta.
        </p>
        <MapLocationPicker
          lat={watch("lat")}
          lng={watch("lng")}
          onChange={async (lat, lng) => {
            setValue("lat", lat, { shouldValidate: true });
            setValue("lng", lng, { shouldValidate: true });
            useAddressStore.getState().setAddress({
              ...useAddressStore.getState().address,
              lat,
              lng,
            });
            await saveToDB();
          }}
        />
      </div>

      <div className="flex flex-col mb-2">
        <span>Código postal</span>
        <input
          type="text"
          className={FIELD_CLASS}
          {...register("postalCode")}
          onInput={(e) => {
            e.currentTarget.value = e.currentTarget.value.replace(
              /[^0-9]/g,
              "",
            );
          }}
        />
        {errors.postalCode && (
          <span className="text-red-500 text-xs mt-1">
            {errors.postalCode.message}
          </span>
        )}
      </div>

      <div className="flex flex-col mb-2">
        <span>Ciudad</span>
        <input
          type="text"
          className={FIELD_CLASS}
          {...register("city")}
        />
        {errors.city && (
          <span className="text-red-500 text-xs mt-1">
            {errors.city.message}
          </span>
        )}
      </div>

      <div className="flex flex-col mb-2">
        <span>País</span>
        <select
          className={FIELD_CLASS}
          {...register("country")}
        >
          <option value="">[ Seleccione ]</option>
          {countries.map((country) => (
            <option key={country.id} value={country.id}>
              {country.name}
            </option>
          ))}
        </select>
        {errors.country && (
          <span className="text-red-500 text-xs mt-1">
            {errors.country.message}
          </span>
        )}
      </div>

      <div className="flex flex-col mb-2">
        <span>Teléfono</span>
        <input
          type="text"
          className={FIELD_CLASS}
          {...register("phone")}
          onInput={(e) => {
            e.currentTarget.value = e.currentTarget.value.replace(
              /[^0-9]/g,
              "",
            );
          }}
        />
        {errors.phone && (
          <span className="text-red-500 text-xs mt-1">
            {errors.phone.message}
          </span>
        )}
      </div>

      <div
        className={clsx("flex flex-col mb-2 transition-[opacity] duration-200 ease-[var(--ease-out-emil)]", {
          "opacity-100 h-auto": selectedShippingMethod === "MRW_OFFICE",
          "opacity-50 hidden": selectedShippingMethod !== "MRW_OFFICE",
        })}
      >
        <span>Oficina MRW (Obligatorio para Agencia MRW)</span>
        <input
          type="text"
          placeholder="Ej: 1300200"
          className={FIELD_CLASS}
          {...register("mrwOffice")}
          onInput={(e) => {
            e.currentTarget.value = e.currentTarget.value.replace(
              /[^0-9]/g,
              "",
            );
          }}
        />
        {errors.mrwOffice && (
          <span className="text-red-500 text-xs mt-1">
            {errors.mrwOffice.message}
          </span>
        )}
      </div>

      <div className="col-span-1 sm:col-span-2 mb-2">
        <div className="inline-flex items-center">
          <label
            className="relative flex cursor-pointer items-center rounded-full p-3"
            htmlFor="checkbox"
          >
            <input
              type="checkbox"
              className="border-gray-500 before:content[''] peer relative h-5 w-5 cursor-pointer appearance-none rounded-md border border-blue-gray-200 transition-[background-color,border-color] before:absolute before:left-2/4 before:top-2/4 before:block before:h-12 before:w-12 before:-translate-x-2/4 before:-translate-y-2/4 before:rounded-full before:bg-blue-gray-500 before:opacity-0 before:transition-opacity checked:border-blue-500 checked:bg-blue-500 checked:before:bg-blue-500 hover:before:opacity-10"
              id="checkbox"
              {...register("rememberAddress")}
            />
            <div className="pointer-events-none absolute top-2/4 left-2/4 -translate-y-2/4 -translate-x-2/4 text-white opacity-0 transition-opacity peer-checked:opacity-100">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-3.5 w-3.5"
                viewBox="0 0 20 20"
                fill="currentColor"
                stroke="currentColor"
                strokeWidth="1"
              >
                <path
                  fillRule="evenodd"
                  d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                  clipRule="evenodd"
                ></path>
              </svg>
            </div>
          </label>

          <span>¿Recordar dirección?</span>
        </div>
      </div>

      {successMsg && (
        <div className="col-span-1 mb-4 animate-scale-in rounded-md border border-emerald-100 bg-emerald-50 p-3 text-sm font-medium text-emerald-700 sm:col-span-2">
          {successMsg}
        </div>
      )}

      {errorMsg && (
        <div className="col-span-1 mb-4 animate-shake rounded-md border border-red-100 bg-red-50 p-3 text-sm font-medium text-red-600 sm:col-span-2">
          {errorMsg}
        </div>
      )}

      <div className="col-span-1 sm:col-span-2 flex flex-col mb-2">
        <button
          disabled={!isValid || isSaving}
          type="submit"
          className={clsx({
            "btn-primary": isValid && !isSaving,
            "btn-disabled": !isValid || isSaving,
          })}
        >
          {isSaving ? "Guardando..." : "Ir al Checkout"}
        </button>
      </div>
    </form>
  );
};
