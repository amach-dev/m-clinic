import { useCallback, useEffect, useId, useRef, useState } from "react";

import {
  getNotifications,
  getUnreadCount,
  markAllNotificationsAsRead,
  markNotificationAsRead,
} from "../services/notificationService";
import {
  REALTIME_CONNECTED_EVENT_NAME,
  REALTIME_EVENT_NAME,
  REALTIME_EVENTS,
} from "../constants/realtimeEvents";

const NOTIFICATIONS_UPDATED_EVENT = "clinic:notifications-updated";
const NOTIFICATION_REALTIME_EVENTS = new Set([
  REALTIME_EVENTS.NOTIFICATIONS_CREATED,
  REALTIME_EVENTS.NOTIFICATIONS_UPDATED,
  REALTIME_EVENTS.NOTIFICATIONS_READ_ALL,
]);

const subscribers = new Map();
let realtimeSyncStarted = false;

function refreshSubscribers(exceptId) {
  subscribers.forEach((refresh, id) => {
    if (id !== exceptId) refresh();
  });
}

function handleNotificationsUpdated(event) {
  refreshSubscribers(event.detail?.sourceId);
}

function handleRealtimeEvent(event) {
  if (!NOTIFICATION_REALTIME_EVENTS.has(event.detail?.type)) return;

  refreshSubscribers();
}

function handleRealtimeConnected() {
  refreshSubscribers();
}

function startRealtimeSync() {
  if (realtimeSyncStarted) return;

  realtimeSyncStarted = true;
  window.addEventListener(
    REALTIME_EVENT_NAME,
    handleRealtimeEvent,
  );
  window.addEventListener(
    REALTIME_CONNECTED_EVENT_NAME,
    handleRealtimeConnected,
  );
  window.addEventListener(
    NOTIFICATIONS_UPDATED_EVENT,
    handleNotificationsUpdated,
  );
}

function stopRealtimeSync() {
  if (!realtimeSyncStarted) return;

  realtimeSyncStarted = false;
  window.removeEventListener(
    REALTIME_EVENT_NAME,
    handleRealtimeEvent,
  );
  window.removeEventListener(
    REALTIME_CONNECTED_EVENT_NAME,
    handleRealtimeConnected,
  );
  window.removeEventListener(
    NOTIFICATIONS_UPDATED_EVENT,
    handleNotificationsUpdated,
  );
}

function subscribe(id, refresh) {
  subscribers.set(id, refresh);
  startRealtimeSync();

  return () => {
    subscribers.delete(id);
    if (subscribers.size === 0) stopRealtimeSync();
  };
}

function broadcastUpdated(sourceId) {
  window.dispatchEvent(
    new CustomEvent(NOTIFICATIONS_UPDATED_EVENT, {
      detail: { sourceId },
    }),
  );
}

function getErrorMessage(error, fallback) {
  const detail = error.response?.data?.detail;
  const status = error.response?.status;

  if (typeof detail === "string") {
    return status ? `${detail} (HTTP ${status})` : detail;
  }

  if (Array.isArray(detail)) {
    const messages = detail
      .map((item) => item?.msg)
      .filter((message) => typeof message === "string");

    if (messages.length) {
      return status
        ? `${messages.join(", ")} (HTTP ${status})`
        : messages.join(", ");
    }
  }

  if (status) return `${fallback} (HTTP ${status})`;
  return error.message || fallback;
}

function isCanceledRequest(error) {
  return error?.name === "AbortError" || error?.code === "ERR_CANCELED";
}

export default function useNotifications({
  page = 1,
  limit = 20,
  enabled = true,
} = {}) {
  const [notifications, setNotifications] = useState([]);
  const [hasMore, setHasMore] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(enabled);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState(null);

  const instanceId = useId();
  const requestIdRef = useRef(0);
  const requestRef = useRef(null);
  const markingReadRef = useRef(new Map());

  const refresh = useCallback(
    async ({ showLoading = false } = {}) => {
      if (!enabled) return;

      const currentRequest = requestRef.current;
      if (currentRequest && !currentRequest.controller.signal.aborted) {
        return currentRequest.promise;
      }

      const controller = new AbortController();
      const requestId = ++requestIdRef.current;
      const request = { controller, promise: null };
      requestRef.current = request;

      if (showLoading) {
        setLoading(true);
        setHasMore(false);
      }

      request.promise = (async () => {
        try {
          const [notificationPage, unread] = await Promise.all([
            getNotifications({ page, limit, signal: controller.signal }),
            getUnreadCount(),
          ]);

          if (
            controller.signal.aborted ||
            requestId !== requestIdRef.current
          ) {
            return;
          }

          setNotifications(notificationPage.items);
          setHasMore(
            notificationPage.page * notificationPage.limit <
              notificationPage.total_count,
          );
          setUnreadCount(Math.max(0, unread));
          setError(null);
        } catch (requestError) {
          if (
            isCanceledRequest(requestError) ||
            requestId !== requestIdRef.current
          ) {
            return;
          }

          setError(
            getErrorMessage(requestError, "Unable to load notifications"),
          );
        } finally {
          if (requestId === requestIdRef.current) {
            requestRef.current = null;
            setLoading(false);
          }
        }
      })();

      return request.promise;
    },
    [enabled, limit, page],
  );

  useEffect(() => {
    if (!enabled) {
      setLoading(false);
      return undefined;
    }

    refresh({ showLoading: true });
    const unsubscribe = subscribe(instanceId, () => refresh());

    return () => {
      unsubscribe();
      requestRef.current?.controller.abort();
      requestRef.current = null;
      // eslint-disable-next-line react-hooks/exhaustive-deps -- This is a request sequence token, not a rendered DOM ref.
      requestIdRef.current++;
    };
  }, [enabled, instanceId, refresh]);

  const markAsRead = useCallback(
    async (notificationId) => {
      const existing = notifications.find(
        (notification) => notification.id === notificationId,
      );
      if (existing?.is_read) return existing;
      const currentRequest = markingReadRef.current.get(notificationId);
      if (currentRequest) return currentRequest;

      setActionLoading(true);
      setError(null);

      const request = (async () => {
        try {
          const updatedNotification =
            await markNotificationAsRead(notificationId);

          setNotifications((current) =>
            current.map((notification) =>
              notification.id === notificationId
                ? { ...notification, ...updatedNotification, is_read: true }
                : notification,
            ),
          );

          if (existing && !existing.is_read) {
            setUnreadCount((current) => Math.max(0, current - 1));
          }

          if (!existing) refresh();
          broadcastUpdated(instanceId);
          return updatedNotification;
        } catch (requestError) {
          setError(
            getErrorMessage(
              requestError,
              "Unable to mark notification as read",
            ),
          );
          throw requestError;
        } finally {
          markingReadRef.current.delete(notificationId);
          setActionLoading(false);
        }
      })();
      markingReadRef.current.set(notificationId, request);
      return request;
    },
    [instanceId, notifications, refresh],
  );

  const markAllAsRead = useCallback(async () => {
    setActionLoading(true);
    setError(null);

    try {
      const updatedCount = await markAllNotificationsAsRead();
      setNotifications((current) =>
        current.map((notification) => ({
          ...notification,
          is_read: true,
        })),
      );
      setUnreadCount(0);
      broadcastUpdated(instanceId);
      return updatedCount;
    } catch (requestError) {
      setError(
        getErrorMessage(
          requestError,
          "Unable to mark all notifications as read",
        ),
      );
      throw requestError;
    } finally {
      setActionLoading(false);
    }
  }, [instanceId]);

  return {
    notifications,
    hasMore,
    unreadCount,
    loading,
    actionLoading,
    error,
    refresh,
    markAsRead,
    markAllAsRead,
  };
}

export function useUnreadNotificationCount() {
  const [unreadCount, setUnreadCount] = useState(0);
  const [error, setError] = useState(null);
  const instanceId = useId();
  const requestIdRef = useRef(0);

  const refresh = useCallback(async () => {
    const requestId = ++requestIdRef.current;

    try {
      const count = await getUnreadCount();
      if (requestId !== requestIdRef.current) return;
      setUnreadCount(Math.max(0, count));
      setError(null);
    } catch (requestError) {
      if (requestId !== requestIdRef.current) return;
      setError(getErrorMessage(requestError, "Unable to load notification count"));
    }
  }, []);

  useEffect(() => {
    refresh();
    return subscribe(instanceId, refresh);
  }, [instanceId, refresh]);

  useEffect(
    () => () => {
      requestIdRef.current++;
    },
    [],
  );

  return { unreadCount, error, refresh };
}
