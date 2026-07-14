"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { deleteAllNotifications, deleteNotification } from "@/actions/notification/delete-notification";
import { generateWishlistAlerts } from "@/actions/notification/generate-wishlist-alerts";
import { getNotifications } from "@/actions/notification/get-notifications";
import { markAllNotificationsAsRead, markNotificationAsRead } from "@/actions/notification/mark-as-read";
import type { AppNotification } from "@/interfaces";
import { queryKeys } from "@/lib/query/query-keys";

export const NOTIFICATION_POLL_INTERVAL_MS = 60_000;

interface UseNotificationsQueryOptions {
  enabled?: boolean;
  refetchIntervalMs?: number | false;
}

const readNotifications = async (): Promise<AppNotification[]> => {
  const notificationsResult = await getNotifications();

  if (!notificationsResult.ok) {
    throw new Error(notificationsResult.message);
  }

  return notificationsResult.items;
};

const getUnreadCount = (notifications: AppNotification[]) =>
  notifications.filter((notification) => !notification.isRead).length;

export const useNotificationsQuery = ({
  enabled = true,
  refetchIntervalMs = NOTIFICATION_POLL_INTERVAL_MS,
}: UseNotificationsQueryOptions = {}) => {
  const query = useQuery({
    queryKey: queryKeys.notifications.list,
    queryFn: readNotifications,
    enabled,
    refetchInterval: enabled ? refetchIntervalMs : false,
  });

  const notifications = query.data ?? [];

  return {
    ...query,
    notifications,
    unreadCount: getUnreadCount(notifications),
  };
};

export const useWishlistAlertGenerationQuery = ({
  enabled = true,
}: Pick<UseNotificationsQueryOptions, "enabled"> = {}) =>
  useQuery({
    queryKey: queryKeys.notifications.wishlistAlertGeneration,
    queryFn: async () => {
      const result = await generateWishlistAlerts();

      if (!result.ok) {
        throw new Error(result.message);
      }

      return result;
    },
    enabled,
    refetchInterval: enabled ? NOTIFICATION_POLL_INTERVAL_MS : false,
    retry: false,
    staleTime: 0,
  });

export const useMarkNotificationAsReadMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (notificationId: string) => {
      const result = await markNotificationAsRead(notificationId);

      if (!result.ok) {
        throw new Error(result.message);
      }
    },
    onMutate: async (notificationId) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.notifications.list });

      const previous = queryClient.getQueryData<AppNotification[]>(
        queryKeys.notifications.list,
      );

      queryClient.setQueryData<AppNotification[]>(
        queryKeys.notifications.list,
        (current = []) =>
          current.map((notification) =>
            notification.id === notificationId
              ? { ...notification, isRead: true }
              : notification,
          ),
      );

      return { previous };
    },
    onError: (_error, _notificationId, context) => {
      if (context?.previous) {
        queryClient.setQueryData(queryKeys.notifications.list, context.previous);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.notifications.list });
    },
  });
};

export const useMarkAllNotificationsAsReadMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const result = await markAllNotificationsAsRead();

      if (!result.ok) {
        throw new Error(result.message);
      }
    },
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: queryKeys.notifications.list });

      const previous = queryClient.getQueryData<AppNotification[]>(
        queryKeys.notifications.list,
      );

      queryClient.setQueryData<AppNotification[]>(
        queryKeys.notifications.list,
        (current = []) => current.map((notification) => ({ ...notification, isRead: true })),
      );

      return { previous };
    },
    onError: (_error, _variables, context) => {
      if (context?.previous) {
        queryClient.setQueryData(queryKeys.notifications.list, context.previous);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.notifications.list });
    },
  });
};

export const useDeleteNotificationMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (notificationId: string) => {
      const result = await deleteNotification(notificationId);

      if (!result.ok) {
        throw new Error(result.message);
      }
    },
    onMutate: async (notificationId) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.notifications.list });

      const previous = queryClient.getQueryData<AppNotification[]>(
        queryKeys.notifications.list,
      );

      queryClient.setQueryData<AppNotification[]>(
        queryKeys.notifications.list,
        (current = []) =>
          current.filter((notification) => notification.id !== notificationId),
      );

      return { previous };
    },
    onError: (_error, _notificationId, context) => {
      if (context?.previous) {
        queryClient.setQueryData(queryKeys.notifications.list, context.previous);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.notifications.list });
    },
  });
};

export const useDeleteAllNotificationsMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const result = await deleteAllNotifications();

      if (!result.ok) {
        throw new Error(result.message);
      }
    },
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: queryKeys.notifications.list });

      const previous = queryClient.getQueryData<AppNotification[]>(
        queryKeys.notifications.list,
      );

      queryClient.setQueryData<AppNotification[]>(queryKeys.notifications.list, []);

      return { previous };
    },
    onError: (_error, _variables, context) => {
      if (context?.previous) {
        queryClient.setQueryData(queryKeys.notifications.list, context.previous);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.notifications.list });
    },
  });
};
