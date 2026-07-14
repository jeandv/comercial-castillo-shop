"use client";

import { useEffect, useRef } from "react";
import { useSession } from "next-auth/react";

import { useNotificationStore } from "@/store";
import {
  NOTIFICATION_POLL_INTERVAL_MS,
  useNotificationsQuery,
  useWishlistAlertGenerationQuery,
} from "./useNotificationsQuery";

/**
 * useNotificationPolling
 *
 * Hook que gestiona el ciclo de vida completo del sistema de notificaciones:
 *   1. Al montar (usuario logueado): genera alertas de wishlist + carga notificaciones.
 *   2. Cada 60 segundos: repite el ciclo mientras el usuario está activo.
 *   3. Detecta notificaciones NUEVAS comparando IDs y dispara el mini-toast.
 *   4. Si el usuario no está logueado, no hace nada.
 */
export function useNotificationPolling() {
  const { data: session, status } = useSession();
  const setNewAlert = useNotificationStore((state) => state.setNewAlert);
  const knownIdsRef = useRef<Set<string>>(new Set());
  const isFirstRun = useRef(true);
  const isAuthenticated = status === "authenticated" && !!session?.user;

  const query = useNotificationsQuery({
    enabled: isAuthenticated,
    refetchIntervalMs: NOTIFICATION_POLL_INTERVAL_MS,
  });
  const alertGenerationQuery = useWishlistAlertGenerationQuery({
    enabled: isAuthenticated,
  });

  useEffect(() => {
    if (!alertGenerationQuery.dataUpdatedAt) return;
    query.refetch();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [alertGenerationQuery.dataUpdatedAt]);

  useEffect(() => {
    if (!isAuthenticated) {
      knownIdsRef.current.clear();
      isFirstRun.current = true;
      return;
    }

    const incoming = query.data;
    if (!incoming) return;

    const newOnes = incoming.filter((notification) =>
      !knownIdsRef.current.has(notification.id),
    );

    incoming.forEach((notification) => knownIdsRef.current.add(notification.id));

    if (!isFirstRun.current && newOnes.length > 0) {
      setNewAlert(newOnes[0]);
    }

    isFirstRun.current = false;
  }, [isAuthenticated, query.data, setNewAlert]);

  return query;
}
