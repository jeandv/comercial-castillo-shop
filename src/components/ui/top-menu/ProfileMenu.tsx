"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import type { Session } from "next-auth";
import clsx from "clsx";
import {
  IoBagOutline,
  IoChevronDownOutline,
  IoCloseOutline,
  IoHeartOutline,
  IoLogOutOutline,
  IoPersonOutline,
} from "react-icons/io5";

import { logout } from "@/actions";
import { useNotificationStore, useUIStore } from "@/store";
import { ConfirmationModal } from "../modal/ConfirmationModal";
import {
  AnchoredDropdownPanel,
  useDropdownDismiss,
} from "../dropdown";

interface ProfileMenuProps {
  session: Session;
}

const menuItems = [
  {
    href: "/profile",
    label: "Mi perfil",
    description: "Datos personales y direcciones",
    icon: IoPersonOutline,
  },
  {
    href: "/orders",
    label: "Mis compras",
    description: "Pedidos, pagos y seguimiento",
    icon: IoBagOutline,
  },
  {
    href: "/wishlist",
    label: "Lista de deseos",
    description: "Productos guardados",
    icon: IoHeartOutline,
  },
];

export const ProfileMenu = ({ session }: ProfileMenuProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);

  const isOpen = useUIStore((state) => state.isProfileMenuOpen);
  const toggleProfileMenu = useUIStore((state) => state.toggleProfileMenu);
  const closeProfileMenu = useUIStore((state) => state.closeProfileMenu);

  const firstName = session.user.name?.split(" ")[0] || "Usuario";
  const initial = session.user.name?.charAt(0).toUpperCase() || "U";
  const isAdmin = session.user.role === "admin";
  const isEmployee = session.user.role === "employee";
  const hasAdminAccess = isAdmin || isEmployee;
  const panelId = "profile-menu-panel";
  const triggerId = "profile-menu-trigger";

  useDropdownDismiss({
    isOpen,
    containerRef,
    onClose: closeProfileMenu,
  });

  const handleToggle = () => {
    useNotificationStore.getState().closeDropdown();
    toggleProfileMenu();
  };

  const handleLogoutRequest = () => {
    closeProfileMenu();
    setIsLogoutModalOpen(true);
  };

  const handleLogout = async () => {
    await logout();
    window.location.replace("/");
  };

  return (
    <div ref={containerRef}>
      <button
        id={triggerId}
        type="button"
        onClick={handleToggle}
        aria-controls={panelId}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        className={clsx(
          "flex min-h-11 items-center rounded-md px-2 py-1 text-slate-600 transition-colors",
          isOpen
            ? "bg-white text-primary-600 shadow-inner"
            : "hover:bg-white hover:text-primary-600",
        )}
      >
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-600 text-sm font-black text-white shadow-sm ring-2 ring-primary-50">
          {initial}
        </span>
        <span className="ml-2 hidden min-w-0 flex-col items-start -space-y-1 sm:flex">
          <span className="text-[10px] font-medium uppercase text-slate-400">
            Mi cuenta
          </span>
          <span className="max-w-[100px] truncate text-xs font-bold leading-tight">
            {firstName}
          </span>
        </span>
        <IoChevronDownOutline
          className={clsx(
            "ml-1 hidden h-4 w-4 transition-transform sm:block",
            isOpen && "rotate-180",
          )}
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        <AnchoredDropdownPanel
          labelledBy={triggerId}
          widthClassName="w-[calc(100vw-2rem)] sm:w-[360px]"
        >
          <div id={panelId}>
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 bg-slate-50/80 px-4 py-4">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary-600 text-lg font-black text-white shadow-md ring-4 ring-primary-50">
                  {initial}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="truncate text-sm font-black text-slate-800">
                      {session.user.name || "Usuario"}
                    </p>
                    {isAdmin && (
                      <span className="rounded-full bg-primary-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-primary-700">
                        Admin
                      </span>
                    )}
                    {isEmployee && (
                      <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-700">
                        Empleado
                      </span>
                    )}
                  </div>
                  <p className="truncate text-xs font-medium text-slate-500">
                    {session.user.email}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeProfileMenu}
                aria-label="Cerrar menu de perfil"
                className="rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
              >
                <IoCloseOutline className="h-4 w-4" />
              </button>
            </div>

            <div className="divide-y divide-slate-100/80 py-1">
              {menuItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  role="menuitem"
                  onClick={closeProfileMenu}
                  className="group flex items-center gap-3 px-4 py-3 transition-colors hover:bg-primary-50/70"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-slate-100 text-slate-500 transition-colors group-hover:bg-primary-100 group-hover:text-primary-700">
                    <item.icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-bold text-slate-700">
                      {item.label}
                    </span>
                    <span className="block truncate text-xs text-slate-400">
                      {item.description}
                    </span>
                  </span>
                </Link>
              ))}
            </div>

            <div className="border-t border-slate-100 bg-slate-50/50 p-3">
              <button
                type="button"
                role="menuitem"
                onClick={handleLogoutRequest}
                className="flex w-full items-center gap-3 rounded-md px-3 py-3 text-left text-red-600 transition-colors hover:bg-red-50"
              >
                <IoLogOutOutline className="h-5 w-5" aria-hidden="true" />
                <span className="text-sm font-bold">Cerrar sesion</span>
              </button>
            </div>
          </div>
        </AnchoredDropdownPanel>
      )}

      <ConfirmationModal
        isOpen={isLogoutModalOpen}
        onClose={() => setIsLogoutModalOpen(false)}
        onConfirm={handleLogout}
        title="Cerrar sesion"
        message="Tu sesion se cerrara en este dispositivo. Puedes volver a ingresar cuando quieras."
        confirmText="Cerrar sesion"
        cancelText="Permanecer"
        variant="danger"
        icon={<IoLogOutOutline size={48} />}
      />
    </div>
  );
};
