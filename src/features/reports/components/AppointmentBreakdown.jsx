import { useMemo } from "react";
import { useTranslation } from "react-i18next";

import {
  AppointmentStatus,
  APPOINTMENT_STATUS_COLORS,
  APPOINTMENT_STATUS_KEYS,
} from "../../../constants/appointment-status";

import styles from "./AppointmentBreakdown.module.css";

function getStatusMeta(status, tAppointments) {
  const normalizedStatus =
    Object.values(AppointmentStatus).find(
      (value) =>
        value.toLowerCase() ===
        String(status ?? "")
          .trim()
          .toLowerCase(),
    ) ||
    status
      ?.toLowerCase()
      .replace(/_/g, " ")
      .replace(/\b\w/g, (char) =>
        char.toUpperCase(),
      ) ||
    "Unknown";

  const statusKey =
    APPOINTMENT_STATUS_KEYS[normalizedStatus];

  return {
    label: statusKey
      ? tAppointments(statusKey)
      : normalizedStatus,
    color:
      APPOINTMENT_STATUS_COLORS[normalizedStatus] ||
      "#94A3B8",
  };
}

export default function AppointmentBreakdown({
  data = [],
}) {
  const { t } = useTranslation("reports");
  const { t: tAppointments } =
    useTranslation("appointments");

  const breakdown = useMemo(() => {
    const normalized = data.map((item) => ({
      status: item.status,
      count: Number(item.count) || 0,
    }));

    const total = normalized.reduce(
      (sum, item) => sum + item.count,
      0,
    );

    return normalized.map((item) => ({
      ...item,
      percentage:
        total > 0
          ? Math.round((item.count / total) * 100)
          : 0,
    }));
  }, [data]);

  if (!breakdown.length) {
    return (
      <div className={styles.empty}>
        {t("charts.appointments.noData")}
      </div>
    );
  }

  return (
    <div className={styles.list}>
      {breakdown.map((item) => {
        const { label, color } = getStatusMeta(
          item.status,
          tAppointments,
        );

        return (
          <div
            className={styles.item}
            key={item.status}
          >
            <div className={styles.itemHeader}>
              <div className={styles.labelGroup}>
                <span
                  className={styles.dot}
                  aria-hidden="true"
                  style={{
                    backgroundColor: color,
                  }}
                />

                <span className={styles.label}>
                  {label}
                </span>
              </div>

              <div className={styles.value}>
                <strong>{item.count}</strong>
                <span>{item.percentage}%</span>
              </div>
            </div>

            <div
              className={styles.track}
              role="progressbar"
              aria-valuenow={item.percentage}
              aria-valuemin="0"
              aria-valuemax="100"
              aria-label={`${label}: ${item.percentage}%`}
            >
              <span
                className={styles.bar}
                style={{
                  width: `${item.percentage}%`,
                  backgroundColor: color,
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}