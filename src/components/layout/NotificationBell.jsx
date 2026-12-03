import { useCallback, useId, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { useAuth } from "../../context/AuthContext";
import { PERMISSIONS } from "../../constants/permissions";
import { useUnreadNotificationCount } from "../../hooks/useNotifications";
import NotificationDropdown from "../../features/notifications/components/NotificationDropdown";
import styles from "./NotificationBell.module.css";

export default function NotificationBell() {
  const { can } = useAuth();

  if (!can(PERMISSIONS.NOTIFICATIONS.VIEW)) return null;

  return <NotificationBellContent />;
}

function NotificationBellContent() {
  const { t } = useTranslation("notifications");
  const panelId = useId();
  const triggerRef = useRef(null);
  const [open, setOpen] = useState(false);
  const { unreadCount, error } = useUnreadNotificationCount();

  const closeDropdown = useCallback(() => setOpen(false), []);
  const label = t("headerLabel", { count: unreadCount });

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className={styles.trigger}
        onClick={() => setOpen((current) => !current)}
        aria-label={label}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        title={error || label}
      >
        <BellIcon />
        {unreadCount > 0 && (
          <span className={styles.count}>
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>
      {open && (
        <NotificationDropdown
          id={panelId}
          open={open}
          onClose={closeDropdown}
          triggerRef={triggerRef}
          unreadCount={unreadCount}
        />
      )}
    </>
  );
}

function BellIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </svg>
  );
}
