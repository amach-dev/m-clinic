import { useTranslation } from "react-i18next";

import Badge from "../../../components/ui/Badge";
import {
  APPOINTMENT_STATUS_KEYS,
} from "../../../constants/appointment-status";

import styles from "./AppointmentRow.module.css";

export default function AppointmentRow({
  appointment,
  onClick,
}) {
  const { t } = useTranslation("appointments");

  const statusClass = `status-${appointment.status
    ?.toLowerCase()
    .replace(/\s+/g, "-")}`;

  const statusKey =
    APPOINTMENT_STATUS_KEYS[
      appointment.status
    ];

  const translatedStatus = statusKey
    ? t(statusKey)
    : appointment.status;
  const hasReason =
    typeof appointment.reason === "string" &&
    appointment.reason.trim().length > 0;

  return (
    <div
      className={`${styles.card} ${styles[statusClass]} ${
        hasReason ? "" : styles.noReason
      }`}
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          onClick();
        }
      }}
    >
      {/* Time */}
      <div className={styles.timeBlock}>
        <span className={styles.time}>
          {appointment.formattedTime}
        </span>
      </div>

      {/* Vertical separator */}
      <div className={styles.line} />

      {/* Main content */}
      <div className={styles.content}>
        <div className={styles.contentTop}>
          <h3 className={styles.patientName}>
            {appointment.patientName}
          </h3>

          <Badge
            variant={getBadgeVariant(
              appointment.status,
            )}
          >
            {translatedStatus}
          </Badge>
        </div>

        {appointment.doctorName && (
          <p className={styles.reason}>
            {t("information.doctor")}: {appointment.doctorName}
          </p>
        )}


      </div>
    </div>
  );
}

function getBadgeVariant(status) {
  const map = {
    Scheduled: "info",
    Completed: "success",
    Cancelled: "danger",
    "No Show": "default",
  };

  return map[status] || "default";
}