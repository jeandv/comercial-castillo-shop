"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  IoCloseOutline,
  IoSparklesOutline,
  IoCopyOutline,
  IoCheckmarkOutline,
} from "react-icons/io5";
import clsx from "clsx";
import confetti from "canvas-confetti";

import { useCouponByCodeQuery } from "@/hooks/useCouponQuery";

const ModalContent = () => {
  const searchParams = useSearchParams();
  const router = useRouter();
  const welcomeCoupon = searchParams.get("welcomeCoupon");
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [couponDetails, setCouponDetails] = useState<{
    code: string;
    discountPercentage: number;
    targetType: string;
  } | null>(null);
  const couponQuery = useCouponByCodeQuery(welcomeCoupon);

  useEffect(() => {
    if (!couponQuery.data?.ok || !couponQuery.data.coupon) return;

    setCouponDetails(couponQuery.data.coupon);
    setIsOpen(true);

    const newUrl = window.location.pathname;
    window.history.replaceState({}, "", newUrl);

    setTimeout(() => {
      confetti({
        particleCount: 150,
        spread: 80,
        origin: { y: 0.6 },
        colors: ["#f59e0b", "#10b981", "#3b82f6", "#ec4899"],
      });
    }, 500);
  }, [couponQuery.data]);

  if (!isOpen || !couponDetails) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(couponDetails.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy", err);
    }
  };

  const handleClose = () => {
    setIsOpen(false);
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-50 animate-fade-in bg-slate-900/40 backdrop-blur-sm"
        onClick={handleClose}
      />

      {/* Modal */}
      <div className="fixed left-1/2 top-1/2 z-50 w-[90%] max-w-md -translate-x-1/2 -translate-y-1/2 animate-scale-in">
        <div className="relative overflow-hidden rounded-md bg-white p-8 text-center shadow-2xl">
          <button
            onClick={handleClose}
            className="motion-pressable absolute right-4 top-4 rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <IoCloseOutline className="h-6 w-6" />
          </button>

          <div className="relative">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-orange-500 shadow-lg shadow-orange-500/30">
              <IoSparklesOutline className="h-8 w-8 text-white" />
            </div>

            <h2 className="mb-2 text-3xl font-black text-slate-900">
              ¡Bienvenido!
            </h2>
            <p className="mb-6 text-sm leading-relaxed text-slate-500">
              Gracias por registrarte. Aquí tienes tu cupón de bienvenida
              activado. Úsalo en el checkout para obtener un{" "}
              <strong>{couponDetails.discountPercentage}% OFF</strong>{" "}
              {couponDetails.targetType === "ALL"
                ? "en toda la tienda"
                : "en productos seleccionados"}
            </p>

            <div className="mb-6 rounded-md border-2 border-dashed border-amber-200 bg-amber-50 p-4">
              <span className="block text-[11px] font-black uppercase tracking-[0.2em] text-amber-600/70 mb-2">
                Tu código exclusivo
              </span>
              <div
                onClick={handleCopy}
                className="motion-pressable group relative mx-auto flex w-full max-w-[200px] cursor-pointer items-center justify-center gap-3 rounded-md bg-white py-3 shadow-sm hover:bg-slate-50 hover:shadow-md"
              >
                <span className="font-mono text-2xl font-black tracking-[0.15em] text-slate-800">
                  {couponDetails.code}
                </span>
                {copied ? (
                  <IoCheckmarkOutline className="h-5 w-5 text-emerald-500" />
                ) : (
                  <IoCopyOutline className="h-5 w-5 text-slate-400 group-hover:text-primary-500 transition-colors" />
                )}
              </div>
              {copied && (
                <span className="mt-2 block animate-scale-in text-xs font-bold text-emerald-600">
                  ¡Código copiado!
                </span>
              )}
            </div>

            <button
              onClick={() => {
                handleClose();
                router.push("/");
              }}
              className="motion-pressable w-full rounded-md bg-slate-900 py-4 text-sm font-black text-white shadow-lg shadow-slate-900/20 hover:bg-slate-800"
            >
              ¡Ya quiero comprar!
            </button>
            <button
              onClick={handleClose}
              className="mt-3 text-xs font-bold text-slate-400 transition-colors duration-150 ease-[var(--ease-out-emil)] hover:text-slate-600"
            >
              Guardarlo para después
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export const WelcomeCouponModal = () => {
  return (
    <Suspense fallback={null}>
      <ModalContent />
    </Suspense>
  );
};
