import Badge from "../../../components/ui/Badge";
import Card from "../../../components/ui/Card";
import { getRelativeTimeParts } from "../../../utils/dateUtils";
import {
  getNotificationEventConfig,
  getNotificationMessage,
  getNotificationSeverity,
  getNotificationSeverityIcon,
  NotificationEventIcon,
} from "../NotificationEventConfig";
import styles from "./NotificationItem.module.css";

const SEVERITY_VARIANTS = {
  info: "info",
  success: "success",
  warning: "warning",
  error: "danger",
  neutral: "default",
};

export default function NotificationItem({
  notification,
  t,
  locale,
  compact = false,
  actionLoading = false,
  onOpen,
}) {
  const isRead = notification.is_read;
  const eventConfig = getNotificationEventConfig(notification);
  const severity = getNotificationSeverity(notification);
  const icon = getNotificationSeverityIcon(severity);
  const message = getNotificationMessage(notification, t);
  const dateParts = getRelativeTimeParts(notification.created_at);
  const formattedDate = dateParts
    ? new Intl.RelativeTimeFormat(locale, { numeric: "auto" }).format(
        dateParts.justNow ? 0 : -dateParts.value,
        dateParts.unit,
      )
    : t("item.dateFallback");

  return (
    <Card
      className={`${styles.item} ${compact ? styles.compact : ""} ${
        isRead ? "" : styles.unread
      }`}
      data-severity={severity}
    >
      <button
        type="button"
        className={styles.openButton}
        onClick={() => onOpen?.(notification)}
        disabled={!onOpen || actionLoading}
      >
        <span className={styles.icon} aria-hidden="true">
          <NotificationEventIcon icon={icon} />
        </span>

        <span className={styles.content}>
          <span className={styles.header}>
            <span className={styles.eventLabel}>
              {t(eventConfig.labelKey)}
            </span>
            <time className={styles.date} dateTime={notification.created_at}>
              {formattedDate}
            </time>
          </span>

          <span className={styles.message}>{message}</span>

          {!compact && (
            <span className={styles.viewDetails}>
              {t("item.viewDetails")}
            </span>
          )}
        </span>
      </button>
    </Card>
  );
}
