import { useTranslation } from "react-i18next";

import styles from "./ServerConnectionStatus.module.css";

export default function ServerConnectionStatus({
  isConnected,
  retrying,
  onRetry,
}) {
  const { t } = useTranslation("common");

  if (isConnected) {
    return null;
  }

  return (
    <aside
      className={`${styles.container} ${styles.disconnected}`}
      role="status"
      aria-live="polite"
      aria-atomic="true"
    >
      <span className={styles.indicator} aria-hidden="true" />
      <div className={styles.content}>
        <p className={styles.title}>
          {t("serverConnection.disconnected")}
        </p>
        <p className={styles.description}>
          {t("serverConnection.unavailableMessage")}
        </p>
        <button
          className={styles.retryButton}
          type="button"
          onClick={onRetry}
          disabled={retrying}
        >
          {retrying
            ? t("serverConnection.checking")
            : t("serverConnection.retry")}
        </button>
      </div>
    </aside>
  );
}
