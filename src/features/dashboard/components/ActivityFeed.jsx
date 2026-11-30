import { useTranslation } from "react-i18next";

import styles from "./ActivityFeed.module.css";

const ICON_MAP = {
  registered: (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="8.5" cy="7" r="4" />
      <line x1="20" y1="8" x2="20" y2="14" />
      <line x1="23" y1="11" x2="17" y2="11" />
    </svg>
  ),

  payment: (
    <svg
      width="14"
      height="14"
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
  ),

  visit: (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  ),

  update: (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  ),
};

function ActivityFeed({ activities = [] }) {
  const { t: tDashboard } = useTranslation("dashboard");
  const { t: tCommon } = useTranslation("common");

  function formatRelativeTime(time) {
    if (!time) {
      return "";
    }

    if (time.justNow) {
      return tCommon("time.justNow");
    }

    const key = `time.${time.unit}`;

    return tCommon(key, {
      count: time.value,
    });
  }

  if (activities.length === 0) {
    return (
      <div className={styles.empty}>
        {tDashboard("activity.empty")}
      </div>
    );
  }

  return (
    <ul className={styles.list}>
      {activities.map((item) => {
        const action = item.actionKey
          ? tDashboard(item.actionKey, {
              defaultValue: item.action,
              ...item.actionParams,
            })
          : item.action;

        const detail = item.detailKey
          ? tDashboard(item.detailKey, {
              defaultValue: item.detail,
              ...item.detailParams,
            })
          : item.detail;

        return (
          <li
            key={item.id}
            className={styles.item}
          >
            <div
              className={`${styles.iconWrapper} ${
                styles[item.type]
              }`}
            >
              {ICON_MAP[item.type] ||
                ICON_MAP.update}
            </div>

            <div className={styles.content}>
              <p className={styles.action}>
                {action}
              </p>

              <p className={styles.detail}>
                {detail}
              </p>
            </div>

            <span className={styles.time}>
              {formatRelativeTime(item.time)}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

export default ActivityFeed;