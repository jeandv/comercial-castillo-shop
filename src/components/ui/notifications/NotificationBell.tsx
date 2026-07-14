"use client";

import { useRef } from "react";
import clsx from "clsx";
import { IoNotificationsOutline } from "react-icons/io5";

import { useNotificationStore, useUIStore } from "@/store";
import { useNotificationPolling } from "@/hooks/useNotificationPolling";
import { NotificationDropdown } from "./NotificationDropdown";
import { NewNotificationToast } from "./NewNotificationToast";
import { useDropdownDismiss } from "../dropdown";

/**
 * NotificationBell
 *
 * Botón circular de campana con:
 *   - Badge con conteo de no-leídas
 *   - Dropdown panel de notificaciones
 *   - Mini-toast al detectar notificaciones nuevas via polling
 *   - Cierre al hacer click fuera (overlay)
 *
 * Registra el hook de polling — este es el único lugar donde se monta.
 */
export const NotificationBell = () => {
  const { unreadCount } = useNotificationPolling(); // Activa el polling global.

  const isDropdownOpen = useNotificationStore((s) => s.isDropdownOpen);
  const toggleDropdown = useNotificationStore((s) => s.toggleDropdown);
  const closeDropdown = useNotificationStore((s) => s.closeDropdown);
  const closeProfileMenu = useUIStore((s) => s.closeProfileMenu);

  const containerRef = useRef<HTMLDivElement>(null);

  useDropdownDismiss({
    isOpen: isDropdownOpen,
    containerRef,
    onClose: closeDropdown,
  });

  const handleToggle = () => {
    closeProfileMenu();
    toggleDropdown();
  };

  return (
    // Sin `relative` — el dropdown posiciona relativo al div actions del TopMenu
    // (el ancestro `relative` más cercano), que sí está alineado al borde derecho.
    // El containerRef sirve únicamente para detectar clicks fuera.
    <div ref={containerRef}>
      {/* Botón campana */}
      <button
        id="notification-bell-btn"
        onClick={handleToggle}
        aria-label="Abrir notificaciones"
        aria-expanded={isDropdownOpen}
        aria-haspopup="true"
        className={clsx(
          "motion-pressable relative rounded-full p-2",
          isDropdownOpen
            ? "text-blue-600 bg-blue-50 shadow-inner"
            : "text-slate-600 hover:text-blue-600 hover:bg-white",
        )}
      >
        {/* Icono campana */}
        <IoNotificationsOutline
          className={clsx(
            "w-6 h-6 transition-transform duration-200",
            unreadCount > 0 && !isDropdownOpen && "animate-[wiggle_1s_ease-in-out_infinite]",
          )}
        />

        {/* Badge de no-leídas */}
        {unreadCount > 0 && (
          <span
            className={clsx(
              "absolute top-0 right-0",
              "flex h-5 w-5 items-center justify-center",
              "rounded-full bg-blue-500 text-[10px] font-bold text-white",
              "ring-2 ring-[#f8fafc] shadow-sm",
              "animate-scale-in",
            )}
            aria-label={`${unreadCount} notificaciones sin leer`}
          >
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {/* Mini-toast de nueva notificación — anclado a este contenedor */}
      <NewNotificationToast />

      {/* Panel dropdown */}
      {isDropdownOpen && (
        <NotificationDropdown onClose={closeDropdown} />
      )}
    </div>
  );
};
