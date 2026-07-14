"use client";

import { useState } from "react";
import type { CSSProperties } from "react";
import Link from "next/link";
import Image from "next/image";
import clsx from "clsx";
import {
  IoNotificationsOutline,
  IoCheckmarkDoneOutline,
  IoTimeOutline,
  IoChevronForwardOutline,
  IoCloseOutline,
  IoStorefrontOutline,
  IoTrashOutline,
} from "react-icons/io5";

import {
  useDeleteAllNotificationsMutation,
  useDeleteNotificationMutation,
  useMarkAllNotificationsAsReadMutation,
  useMarkNotificationAsReadMutation,
  useNotificationsQuery,
} from "@/hooks/useNotificationsQuery";
import type { AppNotification, NotificationType } from "@/interfaces";
import { AnchoredDropdownPanel } from "../dropdown";

// ─── Helpers ──────────────────────────────────────────────────────────────────

const TYPE_CONFIG: Record<
  NotificationType,
  { color: string; bgColor: string; label: string }
> = {
  DISCOUNT: {
    color: "text-rose-600",
    bgColor: "bg-rose-50",
    label: "Descuento",
  },
  COUPON: {
    color: "text-violet-600",
    bgColor: "bg-violet-50",
    label: "Cupón",
  },
  LOW_STOCK: {
    color: "text-amber-600",
    bgColor: "bg-amber-50",
    label: "Poco stock",
  },
  BACK_IN_STOCK: {
    color: "text-emerald-600",
    bgColor: "bg-emerald-50",
    label: "En stock",
  },
};

function formatRelativeTime(date: Date): string {
  const now = Date.now();
  const diff = now - new Date(date).getTime();
  const mins = Math.floor(diff / 60_000);
  const hours = Math.floor(diff / 3_600_000);
  const days = Math.floor(diff / 86_400_000);

  if (mins < 1) return "Ahora";
  if (mins < 60) return `Hace ${mins} min`;
  if (hours < 24) return `Hace ${hours}h`;
  return `Hace ${days}d`;
}

// ─── Item ──────────────────────────────────────────────────────────────────────

interface NotificationItemProps {
  notification: AppNotification;
  onRead: (id: string) => void;
  onDelete: (id: string) => void;
  onClose: () => void;
  index: number;
}

const NotificationItem = ({
  notification,
  onRead,
  onDelete,
  onClose,
  index,
}: NotificationItemProps) => {
  const [isDeleting, setIsDeleting] = useState(false);
  const config = TYPE_CONFIG[notification.type];

  const handleClick = () => {
    if (isDeleting) return;
    if (!notification.isRead) {
      onRead(notification.id);
    }
    onClose();
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (isDeleting) return;

    // 1. Iniciamos animación local
    setIsDeleting(true);

    // 2. Esperamos a que termine la animación (300ms definido en tailwind.config)
    setTimeout(() => {
      // 3. Removemos del cache (optimistic update)
      onDelete(notification.id);
    }, 300);
  };

  const content = (
    <div
      className={clsx(
        "motion-list-item group relative flex cursor-pointer items-start gap-3 overflow-hidden px-4 py-3 transition-[background-color,opacity,transform] duration-150 ease-[var(--ease-out-emil)]",
        notification.isRead
          ? "bg-white hover:bg-slate-50"
          : "bg-blue-50/40 hover:bg-blue-50/70",
        // Animaciones
        isDeleting ? "animate-slide-out" : "animate-item-in",
      )}
      style={{ "--motion-delay": `${Math.min(index, 8) * 30}ms` } as CSSProperties}
      onClick={handleClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === "Enter" && handleClick()}
      aria-label={notification.title}
    >
      {/* Imagen o icono del producto */}
      <div className="shrink-0 mt-0.5">
        {notification.imageUrl ? (
          <div className="relative w-10 h-10 rounded-lg overflow-hidden border border-slate-200 bg-slate-100">
            <Image
              src={notification.imageUrl}
              alt={notification.title}
              fill
              className="object-cover"
              sizes="40px"
            />
          </div>
        ) : (
          <div
            className={clsx(
              "w-10 h-10 rounded-lg flex items-center justify-center",
              config.bgColor,
            )}
          >
            <IoStorefrontOutline className={clsx("w-5 h-5", config.color)} />
          </div>
        )}
      </div>

      {/* Contenido */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5">
          <span
            className={clsx(
              "text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full",
              config.bgColor,
              config.color,
            )}
          >
            {config.label}
          </span>
          {!notification.isRead && (
            <span className="w-2 h-2 rounded-full bg-blue-500 shrink-0" />
          )}
        </div>
        <p className="text-[13px] font-semibold text-slate-800 leading-tight truncate">
          {notification.title}
        </p>
        <p className="text-[12px] text-slate-500 leading-snug mt-0.5 line-clamp-2">
          {notification.message}
        </p>
        <div className="flex items-center gap-1 mt-1.5">
          <IoTimeOutline className="w-3 h-3 text-slate-400" />
          <span className="text-[11px] text-slate-400">
            {formatRelativeTime(notification.createdAt)}
          </span>
        </div>
      </div>

      {/* Acciones: flecha + borrar */}
      <div className="flex items-center gap-1 shrink-0 mt-1 self-center">
        {notification.link && (
          <IoChevronForwardOutline className="w-4 h-4 text-slate-300 group-hover:text-slate-400 transition-colors" />
        )}
        {/* Botón borrar — aparece en hover */}
        <button
          onClick={handleDelete}
          aria-label="Eliminar notificación"
          title="Eliminar"
          className={clsx(
            "rounded-md p-1 transition-[background-color,color,opacity,transform] duration-150 ease-[var(--ease-out-emil)] active:scale-95",
            "text-slate-300 hover:text-rose-500 hover:bg-rose-50",
            // En desktop solo visible en hover del item; en mobile siempre visible
            "opacity-100 sm:opacity-0 sm:group-hover:opacity-100",
          )}
        >
          <IoTrashOutline className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );

  if (notification.link) {
    return <Link href={notification.link}>{content}</Link>;
  }

  return content;
};

// ─── Dropdown ─────────────────────────────────────────────────────────────────

interface NotificationDropdownProps {
  onClose: () => void;
}

export const NotificationDropdown = ({
  onClose,
}: NotificationDropdownProps) => {
  const { notifications, unreadCount } = useNotificationsQuery();
  const markAsReadMutation = useMarkNotificationAsReadMutation();
  const markAllReadMutation = useMarkAllNotificationsAsReadMutation();
  const deleteNotificationMutation = useDeleteNotificationMutation();
  const deleteAllNotificationsMutation = useDeleteAllNotificationsMutation();

  const [confirmDeleteAll, setConfirmDeleteAll] = useState(false);

  const handleMarkAllRead = () => {
    markAllReadMutation.mutate();
  };

  const handleDeleteAll = () => {
    if (!confirmDeleteAll) {
      // Primer click: pide confirmación
      setConfirmDeleteAll(true);
      // Auto-reset si no confirma en 3 segundos
      setTimeout(() => setConfirmDeleteAll(false), 3000);
      return;
    }
    // Segundo click: borra todo
    deleteAllNotificationsMutation.mutate();
    setConfirmDeleteAll(false);
  };

  const total = notifications.length;

  return (
    <AnchoredDropdownPanel labelledBy="notification-bell-btn">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 bg-slate-50/80">
        <div className="flex items-center gap-2">
          <IoNotificationsOutline className="w-5 h-5 text-slate-600" />
          <h3 className="text-sm font-bold text-slate-700">Notificaciones</h3>
        </div>

        <div className="flex items-center gap-1">
          {unreadCount > 0 && (
            <button
              onClick={handleMarkAllRead}
              title="Marcar todas como leídas"
              className={clsx(
                "motion-pressable flex items-center gap-1 rounded-md px-2 py-1 text-[11px]",
                "text-slate-500 hover:text-blue-600 hover:bg-blue-50",
              )}
            >
              <IoCheckmarkDoneOutline className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Leer</span>
            </button>
          )}
          {total > 0 && (
            <button
              onClick={handleDeleteAll}
              title={
                confirmDeleteAll
                  ? "¿Confirmar? Click para borrar todo"
                  : "Borrar todas"
              }
              className={clsx(
                "motion-pressable flex items-center gap-1 rounded-md px-2 py-1 text-[11px]",
                confirmDeleteAll
                  ? "text-white bg-rose-500 hover:bg-rose-600"
                  : "text-slate-500 hover:text-rose-600 hover:bg-rose-50",
              )}
            >
              <IoTrashOutline className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">
                {confirmDeleteAll ? "¿Seguro?" : "Borrar"}
              </span>
            </button>
          )}
          <button
            onClick={onClose}
            className="p-1 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
            aria-label="Cerrar notificaciones"
          >
            <IoCloseOutline className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Lista */}
      <div className="max-h-[400px] overflow-y-auto divide-y divide-slate-100/80 scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent">
        {total === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 px-6 text-center">
            <div className="w-14 h-14 rounded-full bg-slate-100 flex items-center justify-center mb-3">
              <IoNotificationsOutline className="w-7 h-7 text-slate-300" />
            </div>
            <p className="text-sm font-semibold text-slate-500">
              Sin notificaciones
            </p>
            <p className="text-xs text-slate-400 mt-1">
              Te avisaremos cuando haya novedades en tu lista de deseos
            </p>
          </div>
        ) : (
          notifications.map((n, index) => (
            <NotificationItem
              key={n.id}
              notification={n}
              index={index}
              onRead={markAsReadMutation.mutate}
              onDelete={deleteNotificationMutation.mutate}
              onClose={onClose}
            />
          ))
        )}
      </div>

      {/* Footer con contador */}
      {total > 0 && (
        <div className="border-t border-slate-100 px-4 py-2 bg-slate-50/50 flex items-center justify-between">
          <span className="text-[11px] text-slate-400">
            {total === 1 ? "1 notificación" : `${total} notificaciones`}
          </span>
          {unreadCount > 0 && (
            <span className="text-[11px] font-semibold text-blue-500">
              {unreadCount} sin leer
            </span>
          )}
          {unreadCount === 0 && total > 0 && (
            <span className="text-[11px] text-emerald-500 font-medium">
              ✓ Todo leído
            </span>
          )}
        </div>
      )}
    </AnchoredDropdownPanel>
  );
};
