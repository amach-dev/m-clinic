import api from "../api/api";

const BASE_URL = "/notifications";
const JSON_HEADERS = { "Content-Type": "application/json" };
let unreadCountRequest = null;

function isNotificationResponse(notification) {
  return (
    notification !== null &&
    typeof notification === "object" &&
    !Array.isArray(notification) &&
    Number.isInteger(notification.id) &&
    typeof notification.event_key === "string" &&
    typeof notification.severity === "string" &&
    (notification.data === null ||
      (typeof notification.data === "object" &&
        !Array.isArray(notification.data))) &&
    typeof notification.is_read === "boolean" &&
    (typeof notification.read_at === "string" ||
      notification.read_at === null) &&
    typeof notification.created_at === "string"
  );
}

export async function getNotifications({
  page = 1,
  limit = 20,
  signal,
} = {}) {
  const { data } = await api.get(`${BASE_URL}/`, {
    params: { page, limit },
    signal,
    headers: JSON_HEADERS,
  });

  if (
    !data ||
    !Array.isArray(data.items) ||
    !data.items.every(isNotificationResponse) ||
    !Number.isInteger(data.total_count) ||
    !Number.isInteger(data.page) ||
    !Number.isInteger(data.limit)
  ) {
    throw new Error("Invalid notifications response");
  }

  return data;
}

/** @returns {Promise<number>} */
export function getUnreadCount() {
  if (!unreadCountRequest) {
    unreadCountRequest = api
      .get(`${BASE_URL}/unread-count`, { headers: JSON_HEADERS })
      .then(({ data }) => {
        if (!Number.isInteger(data?.unread_count)) {
          throw new Error("Invalid unread count response");
        }

        return data.unread_count;
      })
      .finally(() => {
        unreadCountRequest = null;
      });
  }

  return unreadCountRequest;
}

export async function markNotificationAsRead(notificationId) {
  const { data } = await api.patch(
    `${BASE_URL}/${notificationId}/read`,
    undefined,
    { headers: JSON_HEADERS },
  );

  if (!isNotificationResponse(data)) {
    throw new Error("Invalid mark-as-read response");
  }

  return data;
}

/** @returns {Promise<number>} */
export async function markAllNotificationsAsRead() {
  const { data } = await api.patch(`${BASE_URL}/read-all`, undefined, {
    headers: JSON_HEADERS,
  });

  if (!Number.isInteger(data?.updated_count)) {
    throw new Error("Invalid mark-all-read response");
  }

  return data.updated_count;
}
