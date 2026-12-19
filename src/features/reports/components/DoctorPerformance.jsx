import { useTranslation } from "react-i18next";

import styles from "./DoctorPerformance.module.css";

function formatPercentage(value) {
  if (value === null || value === undefined) {
    return null;
  }

  return `${Number(value).toFixed(1)}%`;
}

export default function DoctorPerformance({ data = [] }) {
  const { t } = useTranslation("reports");

  if (!data.length) {
    return (
      <div className={styles.empty}>
        {t("doctorPerformance.noData")}
      </div>
    );
  }

  return (
    <div className={styles.list}>
      {data.map((doctor) => {
        const completionRate = formatPercentage(
          doctor.completionRate,
        );
        const hasCompletionRate =
          doctor.completionRate !== null &&
          doctor.completionRate !== undefined;
        const completionRateValue = hasCompletionRate
          ? Number(doctor.completionRate)
          : null;

        return (
          <article className={styles.doctor} key={doctor.id}>
            <div className={styles.header}>
              <div className={styles.identity}>
                <strong className={styles.name}>
                  {doctor.name}
                </strong>
                <span className={styles.assigned}>
                  {t("doctorPerformance.totalAppointments")}:{" "}
                  {doctor.totalAppointments}
                </span>
              </div>

              <div className={styles.rate}>
                <strong>
                  {completionRate ?? t("doctorPerformance.notAvailable")}
                </strong>
                <span>{t("doctorPerformance.completionRate")}</span>
              </div>
            </div>

            <div className={styles.track}>
              <span
                className={styles.progress}
                style={{
                  width: `${Math.min(
                    Math.max(completionRateValue ?? 0, 0),
                    100,
                  )}%`,
                }}
                role={hasCompletionRate ? "progressbar" : undefined}
                aria-valuenow={completionRateValue ?? undefined}
                aria-valuemin={hasCompletionRate ? 0 : undefined}
                aria-valuemax={hasCompletionRate ? 100 : undefined}
                aria-label={`${doctor.name}: ${completionRate ?? t("doctorPerformance.notAvailable")}`}
              />
            </div>

            <div className={styles.stats}>
              <div className={styles.stat}>
                <span>{t("doctorPerformance.completed")}</span>
                <strong>{doctor.completed}</strong>
              </div>
              <div className={styles.stat}>
                <span>{t("doctorPerformance.cancelled")}</span>
                <strong>{doctor.cancelled}</strong>
              </div>
              <div className={styles.stat}>
                <span>{t("doctorPerformance.noShow")}</span>
                <strong>{doctor.noShow}</strong>
              </div>
              <div className={styles.stat}>
                <span>{t("doctorPerformance.scheduled")}</span>
                <strong>{doctor.scheduled}</strong>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
