/* eslint-disable @next/next/no-img-element */
import React from "react";
//TO DO: Change img to next/image and use another images icons
export const ProductTrustBadges = () => {
  return (
    <div className="mt-8 grid grid-cols-1 gap-3 py-6 border-y border-slate-100">
      <div className="flex items-center gap-3 px-4 py-2 bg-white rounded-md border border-slate-100 shadow-sm">
        <img
          src="//milfshakes.es/cdn/shop/files/119555.svg?v=1764453664&width=15"
          alt="Easy Returns"
          width="15"
          className="opacity-80"
        />
        <p className="text-xs font-semibold text-slate-800 uppercase tracking-widest">
          Garantía fácil cambio sin complicaciones
        </p>
      </div>

      <div className="flex items-center gap-3 px-4 py-2 bg-white rounded-md border border-slate-100 shadow-sm">
        <img
          src="//milfshakes.es/cdn/shop/files/3112086.svg?v=1764453757&width=35"
          alt="Fast Shipping"
          width="18"
          className="opacity-80"
        />
        <p className="text-xs font-semibold text-slate-800 uppercase tracking-widest">
          Envío rápido con delivery hacia donde estés
        </p>
      </div>

      <div className="flex items-center gap-3 px-4 py-2 bg-white rounded-md border border-slate-100 shadow-sm">
        <img
          src="//milfshakes.es/cdn/shop/files/3789656.svg?v=1764453760&width=24"
          alt="Worldwide Shipping"
          width="18"
          className="opacity-80"
        />
        <p className="text-xs font-semibold text-slate-800 uppercase tracking-widest">
          Tenemos envío a territorio nacional
        </p>
      </div>
    </div>
  );
};
