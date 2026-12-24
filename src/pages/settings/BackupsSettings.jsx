import { useMemo } from "react";
import { useTranslation } from "react-i18next";

import Alert from "../../components/ui/Alert";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import EmptyState from "../../components/ui/EmptyState";
import Table from "../../components/ui/Table";
import { formatDateTime } from "../../utils/dateUtils";
import useBackups from "../../hooks/useBackups";
import BackupRestoreControl from "./BackupRestoreControl";
import styles from "./BackupsSettings.module.css";

function formatFileSize(bytes, locale) {
  if (!Number.isFinite(bytes) || bytes < 0) return "—";

  const units = ["bytes", "KB", "MB", "GB", "TB"];
  let value = bytes;
  let unitIndex = 0;

  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024;
    unitIndex++;
  }

  return `${new Intl.NumberFormat(locale, {
    maximumFractionDigits: 2,
  }).format(value)} ${units[unitIndex]}`;
}

export default function BackupsSettings() {
  const { t, i18n } = useTranslation("settings");
  const {
    backups,
    loading,
    creating,
    downloading,
    pendingDelete,
    setPendingDelete,
    deleting,
    error,
    success,
    loadBackups,
    handleCreateBackup,
    handleDownload,
    handleDeleteBackup,
  } = useBackups();

  const columns = useMemo(
    () => [
      {
        key: "file_name",
        label: t("backups.table.fileName"),
        render: (fileName) => (
          <span className={styles.fileName}>{fileName}</span>
        ),
      },
      {
        key: "file_size_bytes",
        label: t("backups.table.fileSize"),
        width: "140px",
        render: (size) => formatFileSize(size, i18n.resolvedLanguage || "en"),
      },
      {
        key: "created_at",
        label: t("backups.table.createdAt"),
        width: "210px",
        render: (createdAt) => formatDateTime(createdAt) || "—",
      },
      {
        key: "actions",
        label: t("backups.table.actions"),
        width: "170px",
        render: (_, backup) => (
          <div className={styles.rowActions}>
            <Button
              variant="secondary"
              size="sm"
              loading={downloading === backup.file_name}
              disabled={Boolean(downloading) || creating || deleting}
              onClick={() => handleDownload(backup)}
            >
              {t("backups.actions.download")}
            </Button>
            <Button
              variant="dangerGhost"
              size="sm"
              iconOnly
              leftIcon={<DeleteIcon />}
              aria-label={t("backups.actions.deleteFile", {
                fileName: backup.file_name,
              })}
              title={t("backups.actions.delete")}
              disabled={Boolean(downloading) || creating || deleting}
              onClick={() => setPendingDelete(backup)}
            />
          </div>
        ),
      },
    ],
    [
      creating,
      deleting,
      downloading,
      handleDownload,
      setPendingDelete,
      i18n.resolvedLanguage,
      t,
    ],
  );

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <h2 className={styles.title}>{t("backups.title")}</h2>
          <p className={styles.description}>{t("backups.description")}</p>
        </div>
        <div className={styles.headerActions}>
          <BackupRestoreControl
            className={styles.backupRestoreControl}
            disabled={loading || creating || Boolean(downloading) || deleting}
            onRestored={loadBackups}
          />
          <Button
            variant="primary"
            loading={creating}
            disabled={loading || Boolean(downloading) || deleting}
            onClick={handleCreateBackup}
          >
            {creating ? t("backups.actions.creating") : t("backups.actions.create")}
          </Button>
        </div>
      </header>

      {error && (
        <Alert variant="danger" title={t("backups.errors.title")}>
          <div className={styles.alertContent}>
            <span>{error}</span>
            <Button
              variant="ghost"
              size="sm"
              onClick={loadBackups}
              disabled={loading}
            >
              {t("backups.actions.retry")}
            </Button>
          </div>
        </Alert>
      )}

      {success && (
        <Alert variant="success" title={t("backups.messages.title")}>
          {success}
        </Alert>
      )}

      <Card>
        <Card.Header>
          <Card.Title>{t("backups.listTitle")}</Card.Title>
        </Card.Header>
        <Card.Body className={styles.cardBody}>
          {loading ? (
            <Table
              columns={columns}
              data={[]}
              loading
              loadingRows={4}
              emptyMessage={t("backups.empty")}
            />
          ) : backups.length === 0 ? (
            <EmptyState
              title={t("backups.emptyTitle")}
              description={t("backups.empty")}
            />
          ) : (
            <Table
              columns={columns}
              data={backups}
              keyField="file_name"
              emptyMessage={t("backups.empty")}
            />
          )}
        </Card.Body>
      </Card>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        onClose={() => {
          if (!deleting) setPendingDelete(null);
        }}
        onConfirm={handleDeleteBackup}
        title={t("backups.confirmDelete.title")}
        description={t("backups.confirmDelete.description", {
          fileName: pendingDelete?.file_name,
        })}
        confirmText={t("backups.actions.delete")}
        cancelText={t("backups.actions.cancel")}
        confirmVariant="danger"
        loading={deleting}
      />
    </div>
  );
}

function DeleteIcon() {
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
      <path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6" />
      <path d="M10 11v5m4-5v5" />
    </svg>
  );
}
