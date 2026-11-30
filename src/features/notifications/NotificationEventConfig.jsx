const EVENT_CONFIG = {
  "patient.created": {
    group: "business",
    labelKey: "events.patientCreated",
    subjectKey: "messages.subjects.patientCreated",
    action: "entity",
  },
  "appointment.created": {
    group: "business",
    labelKey: "events.appointmentCreated",
    subjectKey: "messages.subjects.appointmentCreated",
    action: "entity",
  },
  "billing.paid": {
    group: "business",
    labelKey: "events.billingPaid",
    subjectKey: "messages.subjects.billingPaid",
    action: "entity",
  },
  "visit.created": {
    group: "business",
    labelKey: "events.visitCreated",
    subjectKey: "messages.subjects.visitCreated",
    action: "entity",
  },
  "user.created": {
    group: "business",
    labelKey: "events.userCreated",
    subjectKey: "messages.subjects.userCreated",
    action: "entity",
  },
  "system.backup_completed": {
    group: "system",
    labelKey: "events.backupCompleted",
    subjectKey: "messages.subjects.backup",
    action: null,
  },
  "system.backup_failed": {
    group: "system",
    labelKey: "events.backupFailed",
    subjectKey: "messages.subjects.backup",
    action: null,
  },
  "system.storage_warning": {
    group: "system",
    labelKey: "events.storageWarning",
    subjectKey: "messages.subjects.storage",
    action: null,
  },
  "system.update_available": {
    group: "system",
    labelKey: "events.updateAvailable",
    subjectKey: "messages.subjects.update",
    action: null,
  },
  "system.database_recovered": {
    group: "system",
    labelKey: "events.databaseRecovered",
    subjectKey: "messages.subjects.databaseRecovery",
    action: null,
  },
};

const SEVERITIES = new Set(["info", "success", "warning", "error"]);
const SEVERITY_ICONS = {
  info: "info",
  success: "success",
  warning: "warning",
  error: "error",
  neutral: "info",
};

export function getNotificationEventConfig(notification) {
  const eventKey =
    typeof notification?.event_key === "string"
      ? notification.event_key
      : "";
  const config = EVENT_CONFIG[eventKey];
  const isSystem = eventKey.startsWith("system.");

  return {
    group: config?.group || (isSystem ? "system" : "business"),
    labelKey: config?.labelKey || "events.unknown",
    subjectKey: config?.subjectKey || "messages.subjects.unknown",
    action: config?.action ?? null,
  };
}

export function getNotificationSeverity(notification) {
  const severity = String(notification.severity || "").toLowerCase();
  return SEVERITIES.has(severity) ? severity : "neutral";
}

export function getNotificationSeverityIcon(severity) {
  return SEVERITY_ICONS[severity] || SEVERITY_ICONS.neutral;
}

export function getNotificationMessage(notification, translate) {
  const { subjectKey } = getNotificationEventConfig(notification);
  const severity = getNotificationSeverity(notification);

  return translate(`messages.bySeverity.${severity}`, {
    subject: translate(subjectKey),
  });
}

export function NotificationEventIcon({ icon }) {
  let shape;

  switch (icon) {
    case "success":
      shape = (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="m8 12 2.5 2.5L16.5 9" />
        </>
      );
      break;
    case "error":
      shape = (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="m9 9 6 6m0-6-6 6" />
        </>
      );
      break;
    case "warning":
      shape = (
        <>
          <path d="M12 3 22 20H2L12 3Z" />
          <path d="M12 9v5M12 17h.01" />
        </>
      );
      break;
    case "info":
      shape = (
        <>
          <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
          <path d="M10 21h4" />
        </>
      );
      break;
    default:
      shape = (
        <>
          <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
          <path d="M10 21h4" />
        </>
      );
  }

  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {shape}
    </svg>
  );
}
