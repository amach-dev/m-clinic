import { NavLink, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";

import { useAuth } from "../../context/AuthContext";
import { PERMISSIONS } from "../../constants/permissions";
import styles from "./Sidebar.module.css";

const NAV_SECTIONS = [
  {
    titleKey: "sidebar.sections.overview",
    items: [
      {
        to: "/",
        labelKey: "sidebar.items.dashboard",
        icon: <DashboardIcon />,
      },
    ],
  },
  {
    titleKey: "sidebar.sections.management",
    items: [
      {
        to: "/patients",
        labelKey: "sidebar.items.patients",
        icon: <PatientsIcon />,
        permission: PERMISSIONS.PATIENTS.VIEW,
      },
      {
        to: "/doctors",
        labelKey: "sidebar.items.doctors",
        icon: <DoctorsIcon />,
        permission: PERMISSIONS.DOCTORS.DOCTORS_VIEW,
      },
      {
        to: "/doctor-time-offs",
        labelKey: "sidebar.items.doctorTimeOffs",
        icon: <CalendarIcon />,
        permission: PERMISSIONS.DOCTOR_TIME_OFF.DOCTOR_TIME_OFF_VIEW,
      },
      {
        to: "/appointments",
        labelKey: "sidebar.items.appointments",
        icon: <CalendarIcon />,
        permission: PERMISSIONS.APPOINTMENTS.VIEW,
      },
    ],
  },
  {
    titleKey: "sidebar.sections.finance",
    items: [
      {
        to: "/billing",
        labelKey: "sidebar.items.billing",
        icon: <BillingIcon />,
        permission: PERMISSIONS.BILLING.VIEW,
      },
      {
        to: "/reports",
        labelKey: "sidebar.items.reports",
        icon: <ReportsIcon />,
        permission: PERMISSIONS.REPORTS.VIEW,
      },
    ],
  },
];

function Sidebar({ collapsed = false, onToggle, clinicName, clinicLogo }) {
  const location = useLocation();
  const { t } = useTranslation("layout");
  const { can } = useAuth();

  const visibleSections = NAV_SECTIONS.map((section) => ({
    ...section,
    items: section.items.filter(
      (item) => !item.permission || can(item.permission),
    ),
  })).filter((section) => section.items.length > 0);

  const translate = (key, fallback) =>
    t(key, {
      defaultValue: fallback,
    });

  return (
    <aside className={`${styles.sidebar} ${collapsed ? styles.collapsed : ""}`}>
      {/* Brand */}
      <div className={styles.brand}>
        <div className={styles.logo}>
          {clinicLogo ? (
            <img src={clinicLogo} alt="" className={styles.logoImage} />
          ) : (
            <span className={styles.logoFallback}>
              {clinicName ? clinicName.charAt(0).toUpperCase() : "C"}
            </span>
          )}
        </div>

        {!collapsed && (
          <span className={styles.brandName}>
            {clinicName || t("sidebar.brand.defaultName")}
          </span>
        )}
      </div>

      {/* Navigation */}
      <nav className={styles.nav}>
        {visibleSections.map((section) => (
          <div key={section.titleKey} className={styles.section}>
            {!collapsed && (
              <div className={styles.sectionTitle}>
                {translate(section.titleKey)}
              </div>
            )}

            {section.items.map((item) => {
              const isActive = location.pathname === item.to;

              const translatedLabel = translate(item.labelKey);

              const link = (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={`${styles.navItem} ${
                    isActive ? styles.navItemActive : ""
                  }`}
                  title={collapsed ? translatedLabel : undefined}
                >
                  <span className={styles.navIcon}>{item.icon}</span>

                  {!collapsed && (
                    <span className={styles.navText}>{translatedLabel}</span>
                  )}

                  {!collapsed && item.badge && (
                    <span className={styles.navBadge}>{item.badge}</span>
                  )}
                </NavLink>
              );

              return link;
            })}
          </div>
        ))}
      </nav>

      {/* Bottom Actions */}
      <div className={styles.footer}>
        {/* Settings */}
        <NavLink
          to="/settings"
          className={({ isActive }) =>
            `${styles.navItem} ${isActive ? styles.navItemActive : ""}`
          }
          title={collapsed ? translate("sidebar.items.settings") : undefined}
        >
          <span className={styles.navIcon}>
            <SettingsIcon />
          </span>

          {!collapsed && (
            <span className={styles.navText}>
              {translate("sidebar.items.settings")}
            </span>
          )}
        </NavLink>

        {/* Collapse Toggle */}
        <button
          className={styles.collapseBtn}
          onClick={onToggle}
          aria-label={
            collapsed
              ? translate("sidebar.actions.expand")
              : translate("sidebar.actions.collapse")
          }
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
            style={{
              transform: collapsed ? "rotate(180deg)" : "rotate(0deg)",
              transition: "transform 0.2s ease",
            }}
          >
            <path d="M15 18l-6-6 6-6" />
          </svg>

          {!collapsed && <span>{translate("sidebar.actions.collapse")}</span>}
        </button>
      </div>
    </aside>
  );
}

// Icons

function DashboardIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="3" y="3" width="7" height="7" />
      <rect x="14" y="3" width="7" height="7" />
      <rect x="14" y="14" width="7" height="7" />
      <rect x="3" y="14" width="7" height="7" />
    </svg>
  );
}

function PatientsIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}

function CalendarIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  );
}

function DoctorsIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}

function DeptIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <polyline points="9 22 9 12 15 12 15 22" />
    </svg>
  );
}

function BillingIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <line x1="12" y1="1" x2="12" y2="23" />
      <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
    </svg>
  );
}

function ReportsIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <line x1="18" y1="20" x2="18" y2="10" />
      <line x1="12" y1="20" x2="12" y2="4" />
      <line x1="6" y1="20" x2="6" y2="14" />
    </svg>
  );
}

function SettingsIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

export default Sidebar;
