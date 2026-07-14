"use client";

import { IoAddOutline, IoRemoveOutline } from "react-icons/io5";

interface Props {
  quantity: number;
  maxQuantity?: number;
  onQuantityChanged: (value: number) => void;
}

export const QuantitySelector = ({ quantity, maxQuantity, onQuantityChanged }: Props) => {
  const onValueChanged = (value: number) => {
    if (quantity + value < 1) return;
    if (maxQuantity !== undefined && quantity + value > maxQuantity) return;

    onQuantityChanged(quantity + value);
  };

  const isAtMax = maxQuantity !== undefined && quantity >= maxQuantity;

  return (
    <div className="flex h-[60px] w-[140px] items-center overflow-hidden rounded-md border border-slate-300 bg-white">
      <button
        onClick={() => onValueChanged(-1)}
        className="flex h-full flex-1 items-center justify-center text-slate-500 transition-[background-color,color,transform] duration-150 ease-[var(--ease-out-emil)] hover:bg-slate-100 hover:text-slate-900 active:scale-95"
        aria-label="Restar cantidad"
      >
        <IoRemoveOutline size={20} />
      </button>

      <span className="flex-1 text-center font-medium text-lg text-slate-900">
        {quantity}
      </span>

      <button
        onClick={() => onValueChanged(+1)}
        disabled={isAtMax}
        className="flex h-full flex-1 items-center justify-center text-slate-500 transition-[background-color,color,transform] duration-150 ease-[var(--ease-out-emil)] hover:bg-slate-100 hover:text-slate-900 active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-slate-500"
        aria-label="Sumar cantidad"
      >
        <IoAddOutline size={20} />
      </button>
    </div>
  );
};
