import { useEffect, useState, useRef, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useTheme } from "../../context/ThemeContext";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";
import Can from "../auth/Can";
import { PERMISSIONS } from "../../constants/permissions";
import styles from "./CommandPalette.module.css";

const COMMANDS = [
  {
    id: "nav-patients",
    labelKey: "commandPalette.commands.goToPatients",
    icon: <PatientsIcon />,
    action: "navigate",
    to: "/patients",
    groupKey: "commandPalette.groups.navigation",
    permission: PERMISSIONS.PATIENTS.VIEW,
  },
  {
    id: "nav-doctors",
    labelKey: "commandPalette.commands.goToDoctors",
    icon: <DoctorsIcon />,
    action: "navigate",
    to: "/doctors",
    groupKey: "commandPalette.groups.navigation",
    permission: PERMISSIONS.DOCTORS.DOCTORS_VIEW,
  },
  {
    id: "nav-doctor-time-offs",
    labelKey: "commandPalette.commands.goToDoctorTimeOffs",
    icon: <CalendarIcon />,
    action: "navigate",
    to: "/doctor-time-offs",
    groupKey: "commandPalette.groups.navigation",
    permission: PERMISSIONS.DOCTOR_TIME_OFF.DOCTOR_TIME_OFF_VIEW,
  },
  {
    id: "nav-appointments",
    labelKey: "commandPalette.commands.goToAppointments",
    icon: <CalendarIcon />,
    action: "navigate",
    to: "/appointments",
    groupKey: "commandPalette.groups.navigation",
    permission: PERMISSIONS.APPOINTMENTS.VIEW,
  },
  {
    id: "nav-reports",
    labelKey: "commandPalette.commands.goToReports",
    icon: <ReportsIcon />,
    action: "navigate",
    to: "/reports",
    groupKey: "commandPalette.groups.navigation",
    permission: PERMISSIONS.REPORTS.VIEW,
  },
  {
    id: "nav-billing",
    labelKey: "commandPalette.commands.goToBilling",
    icon: <BillingIcon />,
    action: "navigate",
    to: "/billing",
    groupKey: "commandPalette.groups.navigation",
    permission: PERMISSIONS.BILLING.VIEW,
  },
  {
    id: "action-add-patient",
    labelKey: "commandPalette.commands.addNewPatient",
    icon: <PlusIcon />,
    action: "navigate",
    to: "/patients?modal=patient",
    groupKey: "commandPalette.groups.actions",
    permission: PERMISSIONS.PATIENTS.CREATE,
  },
  {
    id: "action-add-appt",
    labelKey: "commandPalette.commands.scheduleAppointment",
    icon: <PlusIcon />,
    action: "navigate",
    to: "/appointments?modal=appointment",
    groupKey: "commandPalette.groups.actions",
    permission: PERMISSIONS.APPOINTMENTS.CREATE,
  },
  {
    id: "action-toggle-theme",
    labelKey: "commandPalette.commands.toggleDarkMode",
    icon: <ThemeIcon />,
    action: "theme",
    groupKey: "commandPalette.groups.actions",
  },
];

// Icons

function PatientsIcon() {
  return (
    <svg
      width="16"
      height="16"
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

function DoctorsIcon() {
  return (
    <svg
      width="16"
      height="16"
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

function CalendarIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect
        x="3"
        y="4"
        width="18"
        height="18"
        rx="2"
        ry="2"
      />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  );
}

function ReportsIcon() {
  return (
    <svg
      width="16"
      height="16"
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

function BillingIcon() {
  return (
    <svg
      width="16"
      height="16"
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

function PlusIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}

function ThemeIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="5" />
      <line x1="12" y1="1" x2="12" y2="3" />
      <line x1="12" y1="21" x2="12" y2="23" />
      <line
        x1="4.22"
        y1="4.22"
        x2="5.64"
        y2="5.64"
      />
      <line
        x1="18.36"
        y1="18.36"
        x2="19.78"
        y2="19.78"
      />
      <line x1="1" y1="12" x2="3" y2="12" />
      <line
        x1="21"
        y1="12"
        x2="23"
        y2="12"
      />
      <line
        x1="4.22"
        y1="19.78"
        x2="5.64"
        y2="18.36"
      />
      <line
        x1="18.36"
        y1="5.64"
        x2="19.78"
        y2="4.22"
      />
    </svg>
  );
}

function CommandPalette({ open, onClose }) {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  const inputRef = useRef(null);

  const navigate = useNavigate();

  const { toggleTheme } = useTheme();
  const { can } = useAuth();
  const { t } = useTranslation("layout");

  const visibleCommands = useMemo(
    () =>
      COMMANDS.filter(
        (cmd) =>
          !cmd.permission ||
          can(cmd.permission),
      ),
    [can],
  );

  const translatedCommands = useMemo(
    () =>
      visibleCommands.map((cmd) => ({
        ...cmd,
        label: t(cmd.labelKey),
        group: t(cmd.groupKey),
      })),
    [visibleCommands, t],
  );

  const filtered = useMemo(() => {
    if (!query.trim()) {
      return translatedCommands;
    }

    const normalizedQuery = query
      .trim()
      .toLowerCase();

    return translatedCommands.filter((cmd) =>
      cmd.label
        .toLowerCase()
        .includes(normalizedQuery),
    );
  }, [query, translatedCommands]);

  useEffect(() => {
    if (activeIndex >= filtered.length) {
      setActiveIndex(
        Math.max(filtered.length - 1, 0),
      );
    }
  }, [activeIndex, filtered.length]);

  // Reset on open
  useEffect(() => {
    if (open) {
      setQuery("");
      setActiveIndex(0);

      setTimeout(() => {
        inputRef.current?.focus();
      }, 50);
    }
  }, [open]);

  useEffect(() => {
    if (!open) {
      return;
    }

    function handleGlobalKeyDown(e) {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    }

    document.addEventListener(
      "keydown",
      handleGlobalKeyDown,
    );

    return () =>
      document.removeEventListener(
        "keydown",
        handleGlobalKeyDown,
      );
  }, [open, onClose]);

  function handleKeyDown(e) {
    if (!filtered.length) {
      return;
    }

    if (e.key === "ArrowDown") {
      e.preventDefault();

      setActiveIndex(
        (i) => (i + 1) % filtered.length,
      );
    } else if (e.key === "ArrowUp") {
      e.preventDefault();

      setActiveIndex(
        (i) =>
          (i - 1 + filtered.length) %
          filtered.length,
      );
    } else if (
      e.key === "Enter" &&
      filtered[activeIndex]
    ) {
      handleSelect(filtered[activeIndex]);
    } else if (e.key === "Escape") {
      onClose();
    }
  }

  function handleSelect(cmd) {
    if (cmd.action === "navigate") {
      navigate(cmd.to);
    } else if (cmd.action === "theme") {
      toggleTheme();
    }

    onClose();
  }

  if (!open) {
    return null;
  }

  const groups = {};

  filtered.forEach((cmd) => {
    if (!groups[cmd.group]) {
      groups[cmd.group] = [];
    }

    groups[cmd.group].push(cmd);
  });

  let globalIndex = -1;

  return (
    <div
      className={styles.overlay}
      onClick={onClose}
    >
      <div
        className={styles.panel}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input */}
        <div className={styles.inputWrapper}>
          <svg
            className={styles.searchIcon}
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
            <circle
              cx="11"
              cy="11"
              r="8"
            />

            <line
              x1="21"
              y1="21"
              x2="16.65"
              y2="16.65"
            />
          </svg>

          <input
            ref={inputRef}
            className={styles.input}
            placeholder={t(
              "commandPalette.input.placeholder",
            )}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={handleKeyDown}
            aria-label={t(
              "commandPalette.input.ariaLabel",
            )}
          />

          <kbd className={styles.escapeKey}>
            {t("commandPalette.input.escape")}
          </kbd>
        </div>

        {/* Results List */}
        <div className={styles.list}>
          {filtered.length === 0 && (
            <div className={styles.empty}>
              {t("commandPalette.empty")}
            </div>
          )}

          {Object.entries(groups).map(
            ([group, items]) => (
              <div key={group}>
                <div
                  className={styles.groupTitle}
                >
                  {group}
                </div>

                {items.map((cmd) => {
                  globalIndex++;

                  const isActive =
                    globalIndex ===
                    activeIndex;

                  const button = (
                    <button
                      key={cmd.id}
                      type="button"
                      className={`${
                        styles.item
                      } ${
                        isActive
                          ? styles.itemActive
                          : ""
                      }`}
                      onClick={() =>
                        handleSelect(cmd)
                      }
                      onMouseEnter={() =>
                        setActiveIndex(
                          globalIndex,
                        )
                      }
                    >
                      <span
                        className={
                          styles.itemIcon
                        }
                      >
                        {cmd.icon}
                      </span>

                      <span
                        className={
                          styles.itemLabel
                        }
                      >
                        {cmd.label}
                      </span>
                    </button>
                  );

                  if (!cmd.permission) {
                    return button;
                  }

                  return (
                    <Can
                      key={cmd.id}
                      permission={
                        cmd.permission
                      }
                    >
                      {button}
                    </Can>
                  );
                })}
              </div>
            ),
          )}
        </div>
      </div>
    </div>
  );
}

export default CommandPalette;