"use client";

import Link from "next/link";
import clsx from "clsx";
import { useSession } from "next-auth/react";
import {
  IoCloseOutline,
  IoHomeOutline,
  IoLogInOutline,
  IoLogOutOutline,
  IoBookmarkOutline,
  IoPeopleOutline,
  IoPersonOutline,
  IoSearchOutline,
  IoShirtOutline,
  IoTicketOutline,
  IoGridOutline,
  IoPricetagOutline,
  IoStatsChartOutline,
  IoDocumentTextOutline,
  IoChatboxEllipsesOutline,
  IoSwapHorizontalOutline,
} from "react-icons/io5";

import { useUIStore } from "@/store";
import { logout } from "@/actions";
import { SidebarUserSkeleton } from "../skeletons/UserMenuSkeleton";
import { adminRouteSections } from "@/config/admin.routes";

export const Sidebar = () => {
  const isSideMenuOpen = useUIStore((state) => state.isSideMenuOpen);
  const closeMenu = useUIStore((state) => state.closeSideMenu);

  const { data: session, status } = useSession();
  const isAuthenticated = !!session?.user;
  const isAdmin = session?.user.role === "admin";
  const isEmployee = session?.user.role === "employee";
  const hasAdminAccess = isAdmin || isEmployee;

  return (
    <div>
      {/* Background black */}
      {isSideMenuOpen && (
        <div className="fixed top-0 left-0 w-screen h-screen z-50 bg-slate-900/40 transition-opacity" />
      )}

      {/* Blur */}
      {isSideMenuOpen && (
        <div
          onClick={closeMenu}
          className="animate-fade-in fixed top-0 left-0 w-screen h-screen z-50 backdrop-blur-[2px]"
        />
      )}

      {/* Sidemenu */}
      <nav
        className={clsx(
          "fixed p-8 right-0 top-0 w-full sm:w-[400px] h-screen bg-white z-[60] shadow-premium transform transition-all duration-500 ease-in-out overflow-y-auto",
          {
            "translate-x-full": !isSideMenuOpen,
          },
        )}
      >
        <button
          onClick={() => closeMenu()}
          className="absolute top-6 right-6 p-2 text-slate-400 hover:text-primary-600 hover:bg-primary-50 rounded-full transition-all"
        >
          <IoCloseOutline size={30} />
        </button>

        {/* Search Input */}
        {/* <div className="relative mt-20">
          <IoSearchOutline size={20} className="absolute top-3 left-3 text-slate-400" />
          <form onSubmit={(e) => {
            e.preventDefault();
            const formData = new FormData(e.currentTarget);
            const query = formData.get('query');
            if (query) {
              window.location.href = `/?query=${query}`;
              closeMenu();
            }
          }}>
            <input
              type="text"
              name="query"
              placeholder="Buscar productos..."
              className="w-full bg-slate-50 rounded-md pl-11 py-3 pr-4 text-sm border border-transparent focus:bg-white focus:border-primary-200 focus:ring-4 focus:ring-primary-50 outline-none transition-all placeholder:text-slate-400"
            />
          </form>
        </div> */}

        {/* Menu Items */}
        <div className="mt-8 space-y-1">
          <div className="px-3 mb-3">
            <span className="text-[10px] font-bold tracking-widest text-slate-400 uppercase">
              Mi Cuenta
            </span>
          </div>
          {status === "loading" ? (
            <SidebarUserSkeleton />
          ) : isAuthenticated ? (
            <>
              <Link
                href="/profile"
                onClick={() => closeMenu()}
                className="block px-3 animate-item-in group/card"
              >
                <div className="relative overflow-hidden p-4 my-6 rounded-md bg-gradient-to-br from-slate-50 to-white border border-slate-100 group transition-all hover:border-primary-100 hover:shadow-lg active:scale-[0.98]">
                  <div className="absolute -right-2 -top-2 w-16 h-16 bg-primary-500/5 rounded-full blur-2xl group-hover:bg-primary-500/10 transition-colors" />

                  <div className="flex items-center gap-3 relative z-10">
                    <div className="flex-shrink-0 w-12 h-12 rounded-full bg-primary-600 flex items-center justify-center text-white font-bold text-xl shadow-lg ring-4 ring-primary-50 transition-transform group-hover:scale-105">
                      {session?.user.name?.charAt(0).toUpperCase() || (
                        <IoPersonOutline size={24} />
                      )}
                    </div>
                    <div className="flex flex-col min-w-0">
                      <p className="text-slate-900 font-bold text-base leading-tight truncate flex items-center gap-2">
                        ¡Hola, {session?.user.name?.split(" ")[0] || "Usuario"}!
                        {isAdmin && (
                          <span className="bg-primary-100 text-primary-700 text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">
                            Admin
                          </span>
                        )}
                        {isEmployee && (
                          <span className="bg-amber-100 text-amber-700 text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">
                            Empleado
                          </span>
                        )}
                      </p>
                      <p className="text-slate-500 text-xs truncate">
                        {session?.user.email}
                      </p>
                    </div>
                  </div>
                </div>
              </Link>

              <Link
                href="/profile"
                onClick={() => closeMenu()}
                className="flex items-center p-3 text-slate-600 hover:text-primary-600 hover:bg-primary-50 rounded-md transition-all group"
              >
                <IoPersonOutline
                  size={24}
                  className="group-hover:scale-110 transition-transform"
                />
                <span className="ml-4 font-medium">Perfil</span>
              </Link>


              <button
                className="flex w-full items-center p-3 text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-md transition-all group"
                onClick={async () => {
                  await logout();
                  window.location.replace("/");
                }}
              >
                <IoLogOutOutline
                  size={24}
                  className="group-hover:translate-x-1 transition-transform"
                />
                <span className="ml-4 font-medium">Cerrar Sesión</span>
              </button>
            </>
          ) : (
            <Link
              href="/auth/login"
              className="flex items-center p-3 text-slate-600 hover:text-primary-600 hover:bg-primary-50 rounded-md transition-all group"
              onClick={() => closeMenu()}
            >
              <IoLogInOutline
                size={24}
                className="group-hover:translate-x-1 transition-transform"
              />
              <span className="ml-4 font-medium">Ingresar</span>
            </Link>
          )}


          <div className="pt-6">
            <div className="px-3 mb-3">
              <span className="text-[10px] font-bold tracking-widest text-slate-400 uppercase">
                Explorar
              </span>
            </div>

            <Link
              href="/categories"
              onClick={() => closeMenu()}
              className="flex items-center p-3 text-slate-600 hover:text-primary-600 hover:bg-primary-50 rounded-md transition-all group"
            >
              <IoGridOutline
                size={24}
                className="group-hover:scale-110 transition-transform"
              />
              <span className="ml-4 font-medium">Categorías</span>
            </Link>

            <Link
              href="/brand"
              onClick={() => closeMenu()}
              className="flex items-center p-3 text-slate-600 hover:text-primary-600 hover:bg-primary-50 rounded-md transition-all group"
            >
              <IoPricetagOutline
                size={24}
                className="group-hover:scale-110 transition-transform"
              />
              <span className="ml-4 font-medium">Marcas</span>
            </Link>

            <Link
              href="/orders"
              onClick={() => closeMenu()}
              className="flex items-center p-3 text-slate-600 hover:text-primary-600 hover:bg-primary-50 rounded-md transition-all group"
            >
              <IoTicketOutline
                size={24}
                className="group-hover:scale-110 transition-transform"
              />
              <span className="ml-4 font-medium">Mis Compras</span>
            </Link>

            <Link
              href="/wishlist"
              onClick={() => closeMenu()}
              className="flex items-center p-3 text-slate-600 hover:text-primary-600 hover:bg-primary-50 rounded-md transition-all group"
            >
              <IoBookmarkOutline
                size={24}
                className="group-hover:scale-110 transition-transform"
              />
              <span className="ml-4 font-medium">Lista de deseos</span>
            </Link>

            <Link
              href="/contact"
              onClick={() => closeMenu()}
              className="flex items-center p-3 text-slate-600 hover:text-primary-600 hover:bg-primary-50 rounded-md transition-all group"
            >
              <IoChatboxEllipsesOutline
                size={24}
                className="group-hover:scale-110 transition-transform"
              />
              <span className="ml-4 font-medium">Contacto</span>
            </Link>
          </div>

          {hasAdminAccess && (
            <div className="pt-6">
              <div className="px-3 mb-3">
                <span className="text-[10px] font-bold tracking-widest text-slate-400 uppercase">
                  Administración
                </span>
              </div>

              <Link
                href="/admin"
                onClick={() => closeMenu()}
                className="flex items-center p-3 text-slate-600 hover:text-primary-600 hover:bg-primary-50 rounded-md transition-all group font-bold bg-slate-50 mb-2"
              >
                <IoHomeOutline
                  size={24}
                  className="group-hover:scale-110 transition-transform text-primary-600"
                />
                <span className="ml-4 text-primary-700">Admin Home</span>
              </Link>

              <div className="space-y-5">
                {adminRouteSections.map((section) => {
                  const visibleRoutes = section.routes.filter(
                    (route) => !route.adminOnly || isAdmin
                  );
                  if (visibleRoutes.length === 0) return null;
                  return (
                    <div key={section.title}>
                      <div className="px-3 mb-2">
                        <p className="text-[10px] font-bold tracking-widest text-slate-400 uppercase">
                          {section.title}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-400 leading-snug">
                          {section.subTitle}
                        </p>
                      </div>

                      <div className="space-y-1">
                        {visibleRoutes.map((route) => (
                          <Link
                            key={route.path}
                            href={route.path}
                            onClick={() => closeMenu()}
                            className="flex items-center p-3 text-slate-600 hover:text-primary-600 hover:bg-primary-50 rounded-md transition-all group"
                          >
                            <route.icon
                              size={24}
                              className="group-hover:scale-110 transition-transform"
                            />
                            <span className="ml-4 font-medium">{route.title}</span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </nav>
    </div>
  );
};
