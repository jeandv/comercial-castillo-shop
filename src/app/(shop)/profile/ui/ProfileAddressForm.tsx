"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useSession } from "next-auth/react";
import { IoLocationOutline } from "react-icons/io5";
import clsx from "clsx";

import type { Address } from "@/interfaces";
import {
  addressSchema,
  type AddressFormData,
  type AddressFormInput,
} from "@/lib/schemas/address.schema";
import { setUserAddress } from "@/actions";
import { ShippingMethodSelector } from "@/components/ui/shipping/ShippingMethodSelector";
import { useAddressStore } from "@/store";
import dynamic from "next/dynamic";
import { useCountriesQuery } from "@/hooks/useCountryQuery";
import { useInvalidateUserAddress } from "@/hooks/useUserAddressQuery";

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

const inputCls =
  "w-full p-3 border border-slate-200 rounded-md bg-slate-50 focus:bg-white focus:outline-none focus:ring-4 focus:ring-primary-50 focus:border-primary-300 transition-all text-sm";
const labelCls = "text-sm font-semibold text-slate-700 mb-1";
const errorCls = "text-xs text-red-500 mt-0.5";

interface Props {
  userAddress?: Partial<Address>;
}

export const ProfileAddressForm = ({ userAddress }: Props) => {
  const { data: session } = useSession({ required: true });
  const { data: countries = [] } = useCountriesQuery();
  const invalidateUserAddress = useInvalidateUserAddress();
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<AddressFormInput, any, AddressFormData>({
    resolver: zodResolver(addressSchema),
    mode: "all",
    defaultValues: {
      firstName: userAddress?.firstName ?? "",
      lastName: userAddress?.lastName ?? "",
      address: userAddress?.address ?? "",
      address2: userAddress?.address2 ?? "",
      postalCode: userAddress?.postalCode ?? "",
      city: userAddress?.city ?? "",
      country: userAddress?.country ?? "",
      phone: userAddress?.phone ?? "",
      mrwOffice: userAddress?.mrwOffice ?? "",
      cedula: userAddress?.cedula ?? "",
      rememberAddress: true,
      shippingMethod: userAddress?.shippingMethod ?? "DELIVERY",
      lat: userAddress?.lat,
      lng: userAddress?.lng,
    },
  });

  // Restaura el valor guardado cuando las opciones remotas ya están en cache.
  useEffect(() => {
    if (countries.length > 0 && userAddress?.country) {
      setValue("country", userAddress.country, { shouldValidate: true });
    }
  }, [countries.length, setValue, userAddress?.country]);

  const watchedCountry = watch("country");
  const selectedCountryName = countries.find(
    (c) => c.id === watchedCountry,
  )?.name;

  const onSubmit = async (data: AddressFormData) => {
    setSuccessMsg("");
    setErrorMsg("");

    if (!session?.user?.id) {
      setErrorMsg("No hay sesión activa");
      return;
    }

    const { rememberAddress: _, ...restAddress } = data;
    const resp = await setUserAddress(restAddress as Address, session.user.id);

    if (resp.ok) {
      useAddressStore.getState().setAddress(restAddress as Address);
      invalidateUserAddress(session.user.id);
      setSuccessMsg("Dirección de envío guardada correctamente");
    } else {
      setErrorMsg(resp.message ?? "No se pudo guardar la dirección");
    }
  };

  return (
    <div className="bg-white rounded-md shadow-premium border border-slate-100 p-6 sm:p-8 animate-fade-in">
      <div className="mb-8 border-b border-slate-100 pb-6">
        <h2 className="text-xl font-bold text-slate-900 mb-2 flex items-center gap-2">
          <IoLocationOutline className="text-primary-500" size={22} />
          Dirección de Envío
        </h2>
        <p className="text-sm text-slate-500">
          Esta dirección se usará por defecto en el checkout. Puedes modificarla
          en cualquier momento.
        </p>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4"
      >
        {/* Método de Envío */}
        <div className="sm:col-span-2">
          <ShippingMethodSelector
            selected={(watch("shippingMethod") as any) || "DELIVERY"}
            isSaving={isSubmitting}
            isSuccess={!!successMsg}
            onSelect={(method) => {
              setValue("shippingMethod", method, {
                shouldValidate: true,
                shouldDirty: true,
              });
              handleSubmit(onSubmit)();
            }}
          />
        </div>

        {/* Nombre */}
        <div className="flex flex-col">
          <label className={labelCls}>
            Nombres <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            className={`${inputCls} ${errors.firstName ? "border-red-300 focus:border-red-400 focus:ring-red-50" : ""}`}
            {...register("firstName")}
          />
          {errors.firstName && (
            <span className={errorCls}>{errors.firstName.message}</span>
          )}
        </div>

        {/* Apellido */}
        <div className="flex flex-col">
          <label className={labelCls}>
            Apellidos <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            className={`${inputCls} ${errors.lastName ? "border-red-300 focus:border-red-400 focus:ring-red-50" : ""}`}
            {...register("lastName")}
          />
          {errors.lastName && (
            <span className={errorCls}>{errors.lastName.message}</span>
          )}
        </div>

        {/* Cédula */}
        <div className="flex flex-col">
          <label className={labelCls}>
            Cédula <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            inputMode="numeric"
            className={`${inputCls} ${errors.cedula ? "border-red-300 focus:border-red-400 focus:ring-red-50" : ""}`}
            {...register("cedula")}
            onInput={(e) => {
              e.currentTarget.value = e.currentTarget.value.replace(
                /[^0-9]/g,
                "",
              );
            }}
          />
          {errors.cedula && (
            <span className={errorCls}>{errors.cedula.message}</span>
          )}
        </div>

        {/* Teléfono */}
        <div className="flex flex-col">
          <label className={labelCls}>
            Teléfono <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            inputMode="numeric"
            className={`${inputCls} ${errors.phone ? "border-red-300 focus:border-red-400 focus:ring-red-50" : ""}`}
            {...register("phone")}
            onInput={(e) => {
              e.currentTarget.value = e.currentTarget.value.replace(
                /[^0-9]/g,
                "",
              );
            }}
          />
          {errors.phone && (
            <span className={errorCls}>{errors.phone.message}</span>
          )}
        </div>

        {/* Dirección */}
        <div className="flex flex-col sm:col-span-2">
          <label className={labelCls}>
            Dirección <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            className={`${inputCls} ${errors.address ? "border-red-300 focus:border-red-400 focus:ring-red-50" : ""}`}
            {...register("address")}
          />
          {errors.address && (
            <span className={errorCls}>{errors.address.message}</span>
          )}
        </div>

        {/* Dirección 2 */}
        <div className="flex flex-col sm:col-span-2">
          <label className={labelCls}>
            Punto de referencia{" "}
            <span className="text-slate-400 font-normal text-xs">
              (Opcional)
            </span>
          </label>
          <input
            type="text"
            className={inputCls}
            {...register("address2")}
            placeholder="Apto, piso, referencia..."
          />
        </div>

        {/* Mapa Exacto (Solo Delivery) */}
        <div
          className={clsx(
            "flex flex-col sm:col-span-2 transition-all duration-300",
            {
              "opacity-100 h-auto": watch("shippingMethod") === "DELIVERY",
              "opacity-50 hidden": watch("shippingMethod") !== "DELIVERY",
            },
          )}
        >
          <label className={labelCls}>
            Ubicación Exacta{" "}
            <span className="text-slate-400 font-normal text-xs">
              (Opcional - Ayuda al repartidor)
            </span>
          </label>
          <p className="text-xs text-slate-500 mb-2">
            Mueve el mapa o haz clic para colocar el marcador en tu ubicación
            exacta.
          </p>
          <MapLocationPicker
            lat={watch("lat")}
            lng={watch("lng")}
            onChange={(lat, lng) => {
              setValue("lat", lat, { shouldValidate: true, shouldDirty: true });
              setValue("lng", lng, { shouldValidate: true, shouldDirty: true });
              handleSubmit(onSubmit)();
            }}
          />
        </div>

        {/* Ciudad */}
        <div className="flex flex-col">
          <label className={labelCls}>
            Ciudad <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            className={`${inputCls} ${errors.city ? "border-red-300 focus:border-red-400 focus:ring-red-50" : ""}`}
            {...register("city")}
          />
          {errors.city && (
            <span className={errorCls}>{errors.city.message}</span>
          )}
        </div>

        {/* Código Postal */}
        <div className="flex flex-col">
          <label className={labelCls}>
            Código Postal <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            inputMode="numeric"
            className={`${inputCls} ${errors.postalCode ? "border-red-300 focus:border-red-400 focus:ring-red-50" : ""}`}
            {...register("postalCode")}
            onInput={(e) => {
              e.currentTarget.value = e.currentTarget.value.replace(
                /[^0-9]/g,
                "",
              );
            }}
          />
          {errors.postalCode && (
            <span className={errorCls}>{errors.postalCode.message}</span>
          )}
        </div>

        {/* País */}
        <div className="flex flex-col">
          <div className="flex items-center justify-between mb-1">
            <label className={labelCls}>
              País <span className="text-red-500">*</span>
            </label>
            {selectedCountryName && (
              <span className="text-xs font-medium text-primary-600 bg-primary-50 px-2 py-0.5 rounded-md">
                ✓ {selectedCountryName}
              </span>
            )}
          </div>
          <select
            className={`${inputCls} ${errors.country ? "border-red-300 focus:border-red-400 focus:ring-red-50" : ""}`}
            {...register("country")}
          >
            <option value="">[ Seleccione un país ]</option>
            {countries.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          {errors.country && (
            <span className={errorCls}>{errors.country.message}</span>
          )}
        </div>

        {/* Oficina MRW */}
        <div
          className={clsx("flex flex-col transition-all duration-300", {
            "opacity-100 h-auto": watch("shippingMethod") === "MRW_OFFICE",
            "opacity-50 hidden": watch("shippingMethod") !== "MRW_OFFICE",
          })}
        >
          <label className={labelCls}>
            Oficina MRW <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            inputMode="numeric"
            placeholder="Ej: 1300200"
            className={`${inputCls} ${errors.mrwOffice ? "border-red-300 focus:border-red-400 focus:ring-red-50" : ""}`}
            {...register("mrwOffice")}
            onInput={(e) => {
              e.currentTarget.value = e.currentTarget.value.replace(
                /[^0-9]/g,
                "",
              );
            }}
          />
          {errors.mrwOffice && (
            <span className={errorCls}>
              {errors.mrwOffice.message as string}
            </span>
          )}
        </div>

        {/* Feedback */}
        {errorMsg && (
          <div
            role="alert"
            className="sm:col-span-2 p-3 rounded-md bg-red-50 text-red-600 text-sm font-medium border border-red-100"
          >
            {errorMsg}
          </div>
        )}
        {successMsg && (
          <div
            role="status"
            className="sm:col-span-2 p-3 rounded-md bg-emerald-50 text-emerald-700 text-sm font-medium border border-emerald-100"
          >
            {successMsg}
          </div>
        )}

        {/* Submit */}
        <div className="sm:col-span-2 pt-2">
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-6 py-3 bg-primary-600 hover:bg-primary-700 active:scale-[0.98] text-white font-bold rounded-md transition-all shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center min-w-[180px] cursor-pointer"
          >
            {isSubmitting ? (
              <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              "Guardar mi información"
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
