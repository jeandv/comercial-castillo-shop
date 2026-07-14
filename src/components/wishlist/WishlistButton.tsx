"use client";

import { IoBookmark, IoBookmarkOutline } from "react-icons/io5";

import {
  useToggleWishlistMutation,
  useWishlistStatusQuery,
} from "@/hooks/useWishlistQuery";
import { useUIStore } from "@/store";

interface Props {
  productId: string;
  productTitle: string;
  initialIsInWishlist?: boolean;
  className?: string;
}

export const WishlistButton = ({
  productId,
  productTitle,
  initialIsInWishlist = false,
  className,
}: Props) => {
  const showWishlistToast = useUIStore((state) => state.showWishlistToast);
  const { data: isInWishlist = initialIsInWishlist } = useWishlistStatusQuery(
    productId,
    initialIsInWishlist,
  );
  const toggleMutation = useToggleWishlistMutation(productId);

  const onToggle = async () => {
    if (toggleMutation.isPending) return;

    try {
      const result = await toggleMutation.mutateAsync();
      showWishlistToast(result.action, productTitle);
    } catch (error) {
      const msg = error instanceof Error ? error.message.toLowerCase() : "";
      const isAuthIssue =
        msg.includes("no autenticado") ||
        msg.includes("sesión inválida") ||
        msg.includes("origen");

      showWishlistToast(isAuthIssue ? "auth_required" : "error", productTitle);
    }
  };

  return (
    <button
      type="button"
      onClick={onToggle}
      disabled={toggleMutation.isPending}
      aria-label={isInWishlist ? "Quitar de lista de deseos" : "Agregar a lista de deseos"}
      className={
        className ??
        [
          "motion-pressable h-[60px] w-[60px] shrink-0 rounded-md border-2",
          "flex items-center justify-center",
          "bg-white hover:bg-slate-50",
          "disabled:opacity-60 disabled:cursor-not-allowed",
          isInWishlist
            ? "border-indigo-300 text-indigo-700"
            : "border-slate-200 text-slate-700 hover:border-slate-300",
        ].join(" ")
      }
    >
      {toggleMutation.isPending ? (
        <svg
          className="animate-spin h-5 w-5"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
          />
        </svg>
      ) : isInWishlist ? (
        <IoBookmark size={22} />
      ) : (
        <IoBookmarkOutline size={22} />
      )}
    </button>
  );
};
