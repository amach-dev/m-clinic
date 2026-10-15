import { useTranslation } from "react-i18next";
import { NavLink } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";

import styles from "./SettingsNav.module.css";

const SETTINGS_SECTIONS = [
  {
    titleKey: "navigation.sections.general",
    items: [
      {
        to: "/settings/clinic",
        labelKey: "navigation.items.clinic",
        icon: <ClinicIcon />,
      },
      {
        to: "/settings/appearance",
        labelKey: "navigation.items.appearance",
        icon: <AppearanceIcon />,
      },
    ],
  },
  {
    titleKey: "navigation.sections.access",
    items: [
      {
        to: "/settings/users",
        labelKey: "navigation.items.users",
        icon: <UsersIcon />,
        permission: "users.view",
      },
      {
        to: "/settings/roles",
        labelKey: "navigation.items.roles",
        icon: <RolesIcon />,
        permission: "users.view",
      },
    ],
  },
  {
    titleKey: "navigation.sections.system",
    items: [
      {
        to: "/settings/notifications",
        labelKey: "navigation.items.notifications",
        icon: <NotificationsIcon />,
      },
    ],
  },
];

export default function SettingsNav() {
  const { t } = useTranslation("settings");
  const { can } = useAuth();

  return (
    <nav
      className={styles.nav}
      aria-label={t("navigation.ariaLabel")}
    >
      {SETTINGS_SECTIONS.filter((section) =>
        section.items.some(
          (item) =>
            !item.permission ||
            can(item.permission),
        ),
      ).map((section) => (
        <section
          key={section.titleKey}
          className={styles.section}
        >
          <div className={styles.sectionTitle}>
            {t(section.titleKey)}
          </div>

          <div className={styles.links}>
            {section.items
              .filter(
                (item) =>
                  !item.permission ||
                  can(item.permission),
              )
              .map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `${styles.link} ${
                      isActive
                        ? styles.active
                        : ""
                    }`
                  }
                >
                  <span
                    className={styles.icon}
                    aria-hidden="true"
                  >
                    {item.icon}
                  </span>

                  <span
                    className={styles.label}
                  >
                    {t(item.labelKey)}
                  </span>
                </NavLink>
              ))}
          </div>
        </section>
      ))}
    </nav>
  );
}

function ClinicIcon() {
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
    >
      <path d="M3 21h18" />
      <path d="M5 21V7l7-4 7 4v14" />
      <path d="M9 21v-6h6v6" />
      <path d="M9 10h6" />
      <path d="M12 7v6" />
    </svg>
  );
}

function AppearanceIcon() {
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
    >
      <circle cx="12" cy="12" r="10" />
      <path d="M12 2a10 10 0 0 1 10 10H2A10 10 0 0 1 12 2z" />
    </svg>
  );
}

function NotificationsIcon() {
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
    >
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </svg>
  );
}

function UsersIcon() {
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
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}

function RolesIcon() {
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
      <path d="M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7l8-4z" />
      <path d="M12 8v8" />
      <path d="M8 12h8" />
    </svg>
  );
}