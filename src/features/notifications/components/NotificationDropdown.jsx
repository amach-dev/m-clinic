import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

import useNotifications from "../../../hooks/useNotifications";
import Button from "../../../components/ui/Button";
import EmptyState from "../../../components/ui/EmptyState";
import NotificationDetailsModal from "./NotificationDetailsModal";
import NotificationItem from "./NotificationItem";
import styles from "./NotificationDropdown.module.css";

const PREVIEW_LIMIT = 5;
const PANEL_WIDTH = 380;

export default function NotificationDropdown({
  id,
  open,
  onClose,
  triggerRef,
  unreadCount,
}) {
  const { t, i18n } = useTranslation("notifications");
  const locale = i18n.resolvedLanguage || "en";
  const navigate = useNavigate();
  const panelRef = useRef(null);
  const [position, setPosition] = useState(null);
  const [selectedNotification, setSelectedNotification] = useState(null);
  const {
    notifications,
    loading,
    actionLoading,
    error,
    refresh,
    markAsRead,
    markAllAsRead,
  } = useNotifications({ page: 1, limit: PREVIEW_LIMIT, enabled: open });

  useEffect(() => {
    if (!open) return undefined;

    const updatePosition = () => {
      const rect = triggerRef.current?.getBoundingClientRect();
      if (!rect) return;

      const width = Math.min(PANEL_WIDTH, window.innerWidth - 24);
      setPosition({
        left: Math.max(
          12,
          Math.min(rect.right - width, window.innerWidth - width - 12),
        ),
        top: rect.bottom + 8,
      });
    };

    const handlePointerDown = (event) => {
      if (selectedNotification) return;

      if (
        !triggerRef.current?.contains(event.target) &&
        !panelRef.current?.contains(event.target)
      ) {
        onClose();
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !selectedNotification) {
        onClose();
        triggerRef.current?.focus();
      }
    };

    updatePosition();
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [open, onClose, selectedNotification, triggerRef]);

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
        // The hook exposes the API error in this dropdown.
      }
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await markAllAsRead();
    } catch {
      // The hook exposes the API error in this dropdown.
    }
  };

  if (!open) return null;

  return createPortal(
    <>
      {position && (
        <section
          ref={panelRef}
          id={id}
          className={styles.panel}
          role="dialog"
          aria-label={t("title")}
          dir={i18n.dir()}
          style={{ left: position.left, top: position.top }}
        >
          <header className={styles.header}>
            <div>
              <h2 className={styles.title}>{t("title")}</h2>
              <p className={styles.subtitle}>
                {t("preview.unreadCount", { count: unreadCount })}
              </p>
            </div>
            {unreadCount > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleMarkAllRead}
                loading={actionLoading}
              >
                {t("markAllRead")}
              </Button>
            )}
          </header>

          {error && (
            <div className={styles.error} role="alert">
              <span>{error}</span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => refresh({ showLoading: true })}
              >
                {t("preview.retry")}
              </Button>
            </div>
          )}

          <div className={styles.list}>
            {loading ? (
              <p className={styles.status}>{t("loading")}</p>
            ) : notifications.length > 0 ? (
              notifications.map((notification) => (
                <NotificationItem
                  key={notification.id}
                  notification={notification}
                  t={t}
                  locale={locale}
                  compact
                  actionLoading={actionLoading}
                  onOpen={handleOpenNotification}
                />
              ))
            ) : !error ? (
              <EmptyState
                className={styles.empty}
                title={t("emptyTitle")}
                description={t("emptyDescription")}
              />
            ) : null}
          </div>

          <footer className={styles.footer}>
            <Button
              variant="ghost"
              fullWidth
              onClick={() => {
                onClose();
                navigate("/notifications");
              }}
            >
              {t("preview.viewAll")}
            </Button>
          </footer>
        </section>
      )}
      <NotificationDetailsModal
        notification={selectedNotification}
        t={t}
        locale={locale}
        onClose={() => setSelectedNotification(null)}
      />
    </>,
    document.body,
  );
}
