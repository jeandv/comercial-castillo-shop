"use client";

import Link from "next/link";
import Image from "next/image";
import { useMemo, useState, type CSSProperties } from "react";
import { IoTrashOutline } from "react-icons/io5";

import type { WishlistProduct } from "@/actions/wishlist/get-wishlist";
import {
  useRemoveFromWishlistMutation,
  useWishlistQuery,
} from "@/hooks/useWishlistQuery";
import { useUIStore } from "@/store";

const EMPTY_WISHLIST_ITEMS: WishlistProduct[] = [];

export function WishlistClient({ items }: { items: WishlistProduct[] }) {
  const showWishlistToast = useUIStore((s) => s.showWishlistToast);
  const [removingIds, setRemovingIds] = useState<Record<string, boolean>>({});
  const wishlistQuery = useWishlistQuery({ initialItems: items });
  const removeMutation = useRemoveFromWishlistMutation();
  const localItems = wishlistQuery.data ?? EMPTY_WISHLIST_ITEMS;

  const isEmpty = localItems.length === 0;

  const formatted = useMemo(
    () =>
      localItems.map((i) => ({
        ...i,
        imageUrl: i.image?.startsWith("http")
          ? i.image
          : i.image
            ? `/products/${i.image}`
            : null,
      })),
    [localItems],
  );

  const onRemove = async (productId: string, title: string) => {
    if (removingIds[productId]) return;

    setRemovingIds((p) => ({ ...p, [productId]: true }));

    try {
      await removeMutation.mutateAsync(productId);
      showWishlistToast("removed", title);
    } catch {
      showWishlistToast("error", title);
    } finally {
      setRemovingIds((p) => ({ ...p, [productId]: false }));
    }
  };

  if (isEmpty) {
    return (
      <div className="motion-reveal rounded-md border border-slate-200 bg-white p-10 shadow-sm">
        <p className="text-sm font-medium text-slate-800">
          Aún no tienes productos guardados.
        </p>
        <p className="text-sm text-slate-500 mt-1">
          Cuando guardes un producto, aparecerá aquí para que lo encuentres
          rápido.
        </p>
        <div className="mt-6">
          <Link
            href="/"
            className="motion-pressable inline-flex items-center justify-center rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
          >
            Explorar productos
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
      {formatted.map((item, index) => (
        <div
          key={item.id}
          className="motion-list-item group"
          style={{ "--motion-delay": `${index * 35}ms` } as CSSProperties}
        >
          <Link
            href={`/product/${item.slug}`}
            className="motion-card block overflow-hidden rounded-md border border-slate-200 bg-white shadow-sm hover:shadow-md"
            aria-label={`Ver ${item.title}`}
          >
            <div className="relative aspect-[16/11] overflow-hidden">
              {item.imageUrl ? (
                <Image
                  src={item.imageUrl}
                  alt={item.title}
                  fill
                  //sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-contain transition-transform duration-200 ease-[var(--ease-out-emil)] group-hover:scale-[1.02]"
                />
              ) : (
                <div className="h-full w-full flex items-center justify-center text-slate-400 text-xs">
                  Sin imagen
                </div>
              )}
            </div>

            <div className="p-3">
              <p className="text-sm font-semibold text-slate-900 leading-snug line-clamp-2 truncate">
                {item.title}
              </p>

              <div className="mt-2 flex items-center justify-between gap-2">
                <p className="text-sm font-semibold text-slate-900 tabular-nums">
                  ${item.price}
                </p>

                <div className="flex items-center gap-2">
                  <span className="motion-pressable inline-flex items-center justify-center rounded-md border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
                    Ver
                  </span>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      onRemove(item.id, item.title);
                    }}
                    disabled={!!removingIds[item.id]}
                    className="motion-pressable inline-flex items-center gap-2 rounded-md border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 disabled:cursor-not-allowed disabled:opacity-60"
                    aria-label={`Quitar ${item.title} de lista de deseos`}
                  >
                    <IoTrashOutline size={18} />
                    <span className="hidden sm:inline">Eliminar</span>
                  </button>
                </div>
              </div>
            </div>
          </Link>
        </div>
      ))}
    </div>
  );
}
