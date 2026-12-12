import { useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

import { useAuth } from "../../context/AuthContext";
import Avatar from "../ui/Avatar";
import Dropdown from "../ui/Dropdown";
import NotificationBell from "./NotificationBell";

import styles from "./Header.module.css";

const ROUTE_TITLES = {
  "/": "header.pageTitles.dashboard",
  "/patients": "header.pageTitles.patients",
  "/doctors": "header.pageTitles.doctors",
  "/doctor-time-offs": "header.pageTitles.doctorTimeOffs",
  "/appointments": "header.pageTitles.appointments",
  "/billing": "header.pageTitles.billing",
  "/reports": "header.pageTitles.reports",
  "/settings": "header.pageTitles.settings",
  "/profile": "header.pageTitles.profile",
  "/notifications": "header.pageTitles.notifications",
};

function Header({ onOpenCommandPalette }) {
  const location = useLocation();
  const navigate = useNavigate();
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

  const fallback =
    displayName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "U";

  const userMenuItems = [
    {
      label: t("header.account.menu.profile"),
      onClick: () => navigate("/profile"),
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

        <NotificationBell />

        {/* User Menu */}
        <Dropdown
          align="right"
          items={userMenuItems}
          className={styles.userDropdown}
          trigger={
            <span className={styles.userTrigger}>
              <Avatar
                src={user?.avatarUrl || undefined}
                size="sm"
                
                fallback={fallback}
                alt={displayName}
              />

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