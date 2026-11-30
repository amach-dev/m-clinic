import { useMemo } from "react";
import { useTranslation } from "react-i18next";

import styles from "./ClinicalActivity.module.css";

const ACTIVITIES = [
  {
    key: "visits",
    labelKey: "clinicalActivity.activities.visits",
  },
  {
    key: "prescriptions",
    labelKey: "clinicalActivity.activities.prescriptions",
  },
  {
    key: "labOrders",
    labelKey: "clinicalActivity.activities.labOrders",
  },
];

export default function ClinicalActivity({
  data = {},
}) {
  const { t } = useTranslation("reports");

  const activities = useMemo(() => {
    const normalized = ACTIVITIES.map(
      (activity) => ({
        ...activity,
        value:
          Number(data[activity.key]) || 0,
      }),
    );

    const total = normalized.reduce(
      (sum, activity) => sum + activity.value,
      0,
    );

    return normalized.map((activity) => ({
      ...activity,
      percentage:
        total > 0
          ? Math.round(
              (activity.value / total) * 100,
            )
          : 0,
    }));
  }, [data]);

  const totalActivity = activities.reduce(
    (sum, activity) => sum + activity.value,
    0,
  );

  return (
    <div className={styles.container}>
      <div className={styles.total}>
        <span className={styles.totalLabel}>
          {t("clinicalActivity.total")}
        </span>

        <strong className={styles.totalValue}>
          {totalActivity}
        </strong>
      </div>

      <div className={styles.list}>
        {activities.map((activity) => {
          const label = t(activity.labelKey);

          return (
            <div
              className={styles.item}
              key={activity.key}
            >
              <div
                className={styles.itemHeader}
              >
                <span className={styles.label}>
                  {label}
                </span>

                <div className={styles.value}>
                  <strong>
                    {activity.value}
                  </strong>

                  <span>
                    {activity.percentage}%
                  </span>
                </div>
              </div>

              <div
                className={styles.track}
                role="progressbar"
                aria-valuenow={
                  activity.percentage
                }
                aria-valuemin="0"
                aria-valuemax="100"
                aria-label={`${label}: ${activity.percentage}%`}
              >
                <span
                  className={styles.bar}
                  style={{
                    width: `${activity.percentage}%`,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}