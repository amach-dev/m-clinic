import { useEffect, useState } from "react";

import Button from "../../../components/ui/Button";
import Modal from "../../../components/ui/Modal";
import { getRelativeTimeParts } from "../../../utils/dateUtils";
import {
  getNotificationEventConfig,
  getNotificationMessage,
} from "../NotificationEventConfig";
import styles from "./NotificationDetailsModal.module.css";

const BACKUP_DATA_KEYS = new Set([
  "backup_type",
  "file_name",
  "file_size_bytes",
  "actor_full_name",
  "actor_user_id",
  "error",
]);
const FILE_SIZE_UNITS = ["bytes", "kilobytes", "megabytes", "gigabytes"];

function formatFileSize(bytes, locale, t) {
  if (typeof bytes !== "number" || !Number.isFinite(bytes) || bytes < 0) {
    return t("details.emptyValue");
  }

  let value = bytes;
  let unitIndex = 0;

  while (value >= 1024 && unitIndex < FILE_SIZE_UNITS.length - 1) {
    value /= 1024;
    unitIndex++;
  }

  const formattedValue = new Intl.NumberFormat(locale, {
    maximumFractionDigits: 2,
  }).format(value);

  return `${formattedValue} ${t(
    `details.fileSizeUnits.${FILE_SIZE_UNITS[unitIndex]}`,
  )}`;
}

function formatDataLabel(value) {
  return value
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function formatDataValue(value, locale, emptyValue) {
  if (value === null || value === undefined) return emptyValue;
  if (typeof value === "number") {
    return new Intl.NumberFormat(locale).format(value);
  }
  if (typeof value === "string" || typeof value === "boolean") {
    return String(value);
  }
  return JSON.stringify(value, null, 2);
}

function hasValue(value) {
  return value !== undefined && value !== null && value !== "";
}

function CopyIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="8" y="8" width="13" height="13" rx="2" />
      <path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3" />
    </svg>
  );
}

function CheckIcon() {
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
      aria-hidden="true"
    >
      <path d="m5 12 4 4L19 6" />
    </svg>
  );
}

export default function NotificationDetailsModal({
  notification,
  t,
  locale,
  onClose,
}) {
  const [copyFeedback, setCopyFeedback] = useState("");

  useEffect(() => {
    setCopyFeedback("");
  }, [notification?.id]);

  const isOpen = Boolean(notification);
  const eventConfig = notification
    ? getNotificationEventConfig(notification)
    : null;
  const message = notification
    ? getNotificationMessage(notification, t)
    : "";
  const dateParts = notification
    ? getRelativeTimeParts(notification.created_at)
    : null;
  const formattedDate = dateParts
    ? new Intl.RelativeTimeFormat(locale, { numeric: "auto" }).format(
        dateParts.justNow ? 0 : -dateParts.value,
        dateParts.unit,
      )
    : t("item.dateFallback");
  const data =
    notification?.data &&
    typeof notification.data === "object" &&
    !Array.isArray(notification.data)
      ? notification.data
      : {};
  const actorName =
    typeof data.actor_full_name === "string" && data.actor_full_name.trim()
      ? data.actor_full_name.trim()
      : null;
  const isBackup = notification?.event_key?.startsWith("system.backup_");
  const isBackupFailed =
    notification?.event_key === "system.backup_failed";
  const technicalDetails = hasValue(data.error)
    ? formatDataValue(data.error, locale, t("details.emptyValue"))
    : "";
  const showTechnicalDetails = isBackupFailed || Boolean(technicalDetails);
  const additionalData = Object.entries(data).filter(
    ([key]) =>
      key !== "error" &&
      key !== "actor_full_name" &&
      (isBackup ? !BACKUP_DATA_KEYS.has(key) : key !== "actor_user_id"),
  );
  const backupFields = [
    ["backup_type", t("details.backupType")],
    ["file_name", t("details.fileName")],
    ["file_size_bytes", t("details.fileSize")],
  ].filter(([key]) => hasValue(data[key]));
  const dataRows = [
    {
      key: "created_at",
      label: t("details.createdAt"),
      value: formattedDate,
    },
    ...(actorName
      ? [
          {
            key: "actor_full_name",
            label: t("details.actor"),
            value: actorName,
          },
        ]
      : []),
    ...additionalData.map(([key, value]) => ({
      key,
      label: formatDataLabel(key),
      value: formatDataValue(value, locale, t("details.emptyValue")),
    })),
  ];

  const handleCopyTechnicalDetails = async () => {
    try {
      if (!navigator.clipboard?.writeText || !technicalDetails) {
        throw new Error("Clipboard is unavailable");
      }

      await navigator.clipboard.writeText(technicalDetails);
      setCopyFeedback("copied");
    } catch {
      setCopyFeedback("failed");
    }
  };

  return (
    <Modal
      open={isOpen}
      onClose={onClose}
      title={t("details.title")}
      size="md"
      hideCloseButton
      footer={
        <div className={styles.footer}>
          <Button variant="secondary" onClick={onClose}>
            {t("details.close")}
          </Button>
        </div>
      }
    >
      {notification && (
        <div className={styles.content}>
          <h3 className={styles.notificationTitle}>
            {t(eventConfig.labelKey)}
          </h3>
          <p className={styles.message}>{message}</p>
          <section className={styles.dataSection}>
            <h4 className={styles.dataTitle}>{t("details.dataTitle")}</h4>
            <dl className={styles.dataList}>
              {dataRows.map(({ key, label, value }) => (
                <div className={styles.dataRow} key={key}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </section>
          {isBackup && (
            <section className={styles.dataSection}>
              <h4 className={styles.dataTitle}>
                {t("details.backupTitle")}
              </h4>
              {backupFields.length > 0 ? (
                <dl className={styles.dataList}>
                  {backupFields.map(([key, label]) => {
                    const value =
                      key === "file_size_bytes"
                        ? formatFileSize(data[key], locale, t)
                        : formatDataValue(
                            data[key],
                            locale,
                            t("details.emptyValue"),
                          );

                    return (
                      <div className={styles.dataRow} key={key}>
                        <dt>{label}</dt>
                        <dd>{value}</dd>
                      </div>
                    );
                  })}
                </dl>
              ) : (
                <p className={styles.fallback}>
                  {t("details.noBackupDetails")}
                </p>
              )}
            </section>
          )}

          {showTechnicalDetails && (
            <details className={styles.technicalSection}>
              <summary>{t("details.technicalTitle")}</summary>
              {technicalDetails ? (
                <>
                  <pre className={styles.technicalText}>
                    {technicalDetails}
                  </pre>
                  <div className={styles.technicalActions}>
                    <Button
                      variant="secondary"
                      size="sm"
                      iconOnly
                      className={
                        copyFeedback === "copied" ? styles.copiedButton : ""
                      }
                      leftIcon={
                        copyFeedback === "copied" ? (
                          <CheckIcon />
                        ) : (
                          <CopyIcon />
                        )
                      }
                      aria-label={t(
                        copyFeedback === "copied"
                          ? "details.copied"
                          : "details.copyTechnical",
                      )}
                      title={t(
                        copyFeedback === "copied"
                          ? "details.copied"
                          : "details.copyTechnical",
                      )}
                      onClick={handleCopyTechnicalDetails}
                    />
                  </div>
                  {copyFeedback === "failed" && (
                    <p className={styles.copyError} role="status">
                      {t("details.copyFailed")}
                    </p>
                  )}
                </>
              ) : (
                <p className={styles.fallback}>
                  {t("details.noTechnicalDetails")}
                </p>
              )}
            </details>
          )}
        </div>
      )}
    </Modal>
  );
}
