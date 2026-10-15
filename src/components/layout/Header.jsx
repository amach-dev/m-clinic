import { useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";

import { useAuth } from "../../context/AuthContext";
import Dropdown from "../ui/Dropdown";

import styles from "./Header.module.css";

const ROUTE_TITLES = {
  "/": "header.pageTitles.dashboard",
  "/patients": "header.pageTitles.patients",
  "/appointments": "header.pageTitles.appointments",
  "/billing": "header.pageTitles.billing",
  "/reports": "header.pageTitles.reports",
  "/settings": "header.pageTitles.settings",
};

function Header({ onOpenCommandPalette }) {
  const location = useLocation();
  const { t } = useTranslation("layout");

  const { user, logout } = useAuth();

  const normalizedPath = location.pathname;

  const isPatientDetailsRoute =
    /^\/patients\/.+/.test(normalizedPath);

  const isAppointmentDetailsRoute =
    /^\/appointments\/.+/.test(normalizedPath);

  const isSettingsRoute =
    /^\/settings(\/.+)?/.test(normalizedPath);

  const titleKey =
    ROUTE_TITLES[normalizedPath] ||
    (isPatientDetailsRoute
      ? "header.pageTitles.patients"
      : "") ||
    (isAppointmentDetailsRoute
      ? "header.pageTitles.appointments"
      : "") ||
    (isSettingsRoute
      ? "header.pageTitles.settings"
      : "header.pageTitles.page");

  const title = t(titleKey);

  const isMac =
    typeof navigator !== "undefined" &&
    /Mac|iPod|iPhone|iPad/.test(
      navigator.platform
    );

  const shortcutLabel = isMac
    ? "⌘S"
    : "Ctrl+S";

  const displayName =
    user?.displayName || t("header.account.defaultUser");

  const userMenuItems = [
    {
      label: t("header.account.menu.profile"),
      onClick: () => {
        // Profile page will be added later.
      },
    },
    {
      label: t("header.account.menu.settings"),
      onClick: () => {
        // Account settings will be connected later.
      },
    },
    {
      divider: true,
    },
    {
      label: t("header.account.menu.signOut"),
      danger: true,
      onClick: logout,
    },
  ];

  return (
    <header className={styles.header}>
      {/* Left: Title */}
      <div className={styles.left}>
        <h1 className={styles.title}>
          {title}
        </h1>
      </div>

      {/* Right: Actions */}
      <div className={styles.right}>
        {/* Command Palette Trigger */}
        <button
          type="button"
          className={styles.searchBtn}
          onClick={onOpenCommandPalette}
          aria-label={t("header.actions.search")}
        >
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="8" />

            <line
              x1="21"
              y1="21"
              x2="16.65"
              y2="16.65"
            />
          </svg>

          <span>
            {t("header.actions.search")}
          </span>

          <kbd className={styles.kbd}>
            {shortcutLabel}
          </kbd>
        </button>

        {/* Notifications */}
        <button
          type="button"
          className={styles.iconBtn}
          aria-label={t(
            "header.actions.notifications"
          )}
        >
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

          <span className={styles.notifDot} />
        </button>

        {/* User Menu */}
        <Dropdown
          align="right"
          items={userMenuItems}
          className={styles.userDropdown}
          trigger={
            <span className={styles.userTrigger}>
              <span
                className={styles.accountIcon}
                aria-hidden="true"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle
                    cx="12"
                    cy="8"
                    r="3.5"
                  />

                  <path d="M5 20c.8-3.3 3.1-5 7-5s6.2 1.7 7 5" />
                </svg>
              </span>

              <span className={styles.userInfo}>
                <span className={styles.userName}>
                  {displayName}
                </span>
              </span>

              <svg
                className={styles.userChevron}
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </span>
          }
        />
      </div>
    </header>
  );
}

export default Header;