"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { IoCartOutline, IoMenuOutline, IoPersonOutline } from "react-icons/io5";
import { useSession } from "next-auth/react";

import { titleFont } from "@/config/fonts";
import { useCartStore, useUIStore } from "@/store";
import { SearchBar, CategoryNavbar } from "@/components";
import { TopMenuUserSkeleton } from "../skeletons/UserMenuSkeleton";
import { NotificationBell } from "../notifications/NotificationBell";
import { ProfileMenu } from "./ProfileMenu";

export const TopMenu = () => {
  const { data: session, status } = useSession();
  const openSideMenu = useUIStore((state) => state.openSideMenu);
  const totalItemsInCart = useCartStore((state) => state.getTotalItems());

  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setLoaded(true);
  }, []);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200 bg-[#f8fafc] shadow-sm transition-[box-shadow,border-color,background-color] duration-200 ease-[var(--ease-out-emil)]">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-10">
        <div className="flex items-center justify-between gap-4 py-4">
          <div className="flex-shrink-0">
            <Link
              href="/"
              className="flex items-center transition-opacity duration-150 ease-[var(--ease-out-emil)] hover:opacity-90"
            >
              <span
                className={`${titleFont.className} text-2xl font-semibold tracking-tighter text-primary-700 antialiased`}
              >
                JeandvShop
              </span>
            </Link>
          </div>

          <nav className="hidden items-center gap-4 text-sm font-bold text-slate-600 lg:flex">
            <Link
              href="/contact"
              className="transition-colors duration-150 ease-[var(--ease-out-emil)] hover:text-primary-600"
            >
              Contactanos
            </Link>
          </nav>

          <div className="hidden flex-grow justify-center md:flex">
            <SearchBar />
          </div>

          <div className="relative flex items-center space-x-2 sm:space-x-4">
            {status === "loading" ? (
              <TopMenuUserSkeleton />
            ) : session?.user ? (
              <ProfileMenu session={session} />
            ) : (
              <Link
                href="/auth/login"
                className="motion-pressable flex min-h-11 items-center rounded-md px-2 py-1 text-slate-600 hover:bg-white hover:text-primary-600"
              >
                <IoPersonOutline className="h-6 w-6" />
                <div className="ml-2 hidden flex-col -space-y-1 sm:flex">
                  <span className="text-[10px] font-medium uppercase text-slate-400">
                    Bienvenido
                  </span>
                  <span className="max-w-[100px] truncate text-xs font-bold leading-tight">
                    Iniciar Sesion
                  </span>
                </div>
              </Link>
            )}

            {session?.user && <NotificationBell />}

            <button
              type="button"
              onClick={useUIStore.getState().openCartDrawer}
              aria-label="Abrir carrito"
              className="motion-pressable relative rounded-full p-2 text-slate-600 hover:bg-white hover:text-primary-600"
            >
              {loaded && totalItemsInCart > 0 && (
                <span className="animate-scale-in absolute right-0 top-0 flex h-5 w-5 items-center justify-center rounded-full bg-primary-600 text-[10px] font-bold text-white shadow-sm ring-2 ring-[#f8fafc]">
                  {totalItemsInCart}
                </span>
              )}
              <IoCartOutline className="h-6 w-6" />
            </button>

            <button
              type="button"
              onClick={openSideMenu}
              aria-label="Abrir menu"
              className="motion-pressable rounded-full p-2 text-slate-600 hover:bg-white hover:text-primary-600"
            >
              <IoMenuOutline className="h-7 w-7" />
            </button>
          </div>
        </div>

        <div className="pb-4 md:hidden">
          <SearchBar />
        </div>

        <div className="border-t border-slate-100/50">
          <CategoryNavbar />
        </div>
      </div>
    </header>
  );
};
