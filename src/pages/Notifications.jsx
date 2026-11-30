import { useState } from "react";
import { useTranslation } from "react-i18next";

import useNotifications from "../hooks/useNotifications";
import Alert from "../components/ui/Alert";
import Button from "../components/ui/Button";
import EmptyState from "../components/ui/EmptyState";
import Pagination from "../components/ui/Pagination";
import Skeleton from "../components/ui/Skeleton";
import NotificationItem from "../features/notifications/components/NotificationItem";
import NotificationDetailsModal from "../features/notifications/components/NotificationDetailsModal";

import styles from "./Notifications.module.css";

const PAGE_SIZE = 20;

export default function NotificationsPage() {
  const { t, i18n } = useTranslation("notifications");
  const [page, setPage] = useState(1);
  const [selectedNotification, setSelectedNotification] = useState(null);
  const {
    notifications,
    hasMore,
    unreadCount,
    loading,
    actionLoading,
    error,
    refresh,
    markAsRead,
    markAllAsRead,
  } = useNotifications({ page, limit: PAGE_SIZE });

  const locale = i18n.resolvedLanguage || "en";
  const totalPages = page + (hasMore ? 1 : 0);

  const handleOpenNotification = async (notification) => {
    setSelectedNotification(notification);

    if (!notification.is_read) {
      try {
        const updatedNotification = await markAsRead(notification.id);
        setSelectedNotification((current) =>
          current?.id === notification.id
            ? { ...current, ...updatedNotification }
            : current,
        );
      } catch {
        // The hook exposes the API error in the page alert.
      }
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await markAllAsRead();
    } catch {
      // The hook exposes the API error in the page alert.
    }
  };

  return (
    <div className={`${styles.page} stagger`} dir={i18n.dir()}>
      <div className="page-header">
        <div>
          <h1 className="page-header__title">{t("title")}</h1>
          <p className="page-header__subtitle">
            {t("systemFeed.description")}
          </p>
        </div>

        {unreadCount > 0 && (
          <div className="page-header__actions">
            <Button
              variant="secondary"
              onClick={handleMarkAllRead}
              loading={actionLoading}
            >
              {t("markAllRead")}
            </Button>
          </div>
        )}
      </div>

      {error && (
        <Alert
          variant="danger"
          title={t("errors.title")}
          className="mb-4"
        >
          <span>{error}</span>{" "}
          <Button
            size="sm"
            variant="ghost"
            onClick={() => refresh({ showLoading: true })}
          >
            {t("preview.retry")}
          </Button>
        </Alert>
      )}

      {loading ? (
        <div className={styles.list} aria-label={t("loading")}>
          {Array.from({ length: 4 }, (_, index) => (
            <Skeleton
              key={index}
              variant="card"
              style={{ height: 112 }}
            />
          ))}
        </div>
      ) : notifications.length === 0 && !error ? (
        <EmptyState
          title={t("emptyTitle")}
          description={t("emptyDescription")}
        />
      ) : (
        notifications.length > 0 && (
          <section className={styles.feed}>
            <div className={styles.list}>
              {notifications.map((notification) => (
                <NotificationItem
                  key={notification.id}
                  notification={notification}
                  t={t}
                  locale={locale}
                  actionLoading={actionLoading}
                  onOpen={handleOpenNotification}
                />
              ))}
            </div>
          </section>
        )
      )}

      {(page > 1 || hasMore) && !loading && (
        <div className={styles.pagination}>
          <Pagination
            page={page}
            totalPages={totalPages}
            onChange={setPage}
            showInfo={false}
            ariaLabel={t("pagination.label")}
            previousLabel={t("pagination.previous")}
            nextLabel={t("pagination.next")}
            getPageLabel={(currentPage) =>
              t("pagination.goToPage", { page: currentPage })
            }
          />
          <span>{t("pagination.page", { page })}</span>
        </div>
      )}

      <NotificationDetailsModal
        notification={selectedNotification}
        t={t}
        locale={locale}
        onClose={() => setSelectedNotification(null)}
      />
    </div>
  );
}
