import { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import Alert from "../../components/ui/Alert";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import EmptyState from "../../components/ui/EmptyState";
import Table from "../../components/ui/Table";
import { formatDateTime } from "../../utils/dateUtils";
import {
  createBackup,
  deleteBackup,
  downloadBackup,
  getBackups,
} from "../../services/backupService";
import { saveBackupFile } from "../../features/settings/utils/saveBackupFile";
import styles from "./BackupsSettings.module.css";

function getErrorMessage(error, fallback) {
  const detail = error.response?.data?.detail;

  if (typeof detail === "string") return detail;

  if (Array.isArray(detail)) {
    const messages = detail
      .map((item) => item?.msg)
      .filter((message) => typeof message === "string");

    if (messages.length > 0) return messages.join(", ");
  }

  return error.message || fallback;
}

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
  const [backups, setBackups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [downloading, setDownloading] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadBackups = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      setBackups(await getBackups());
    } catch (requestError) {
      setError(getErrorMessage(requestError, t("backups.errors.load")));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    loadBackups();
  }, [loadBackups]);

  const handleCreateBackup = async () => {
    setCreating(true);
    setError("");
    setSuccess("");

    try {
      const createdBackup = await createBackup();
      setSuccess(
        t("backups.messages.created", {
          fileName: createdBackup.file_name,
        }),
      );
      await loadBackups();
    } catch (requestError) {
      setError(getErrorMessage(requestError, t("backups.errors.create")));
    } finally {
      setCreating(false);
    }
  };

  const handleDownload = async (backup) => {
    setDownloading(backup.file_name);
    setError("");
    setSuccess("");

    try {
      const blob = await downloadBackup(backup.file_name);
      const saved = await saveBackupFile(blob, backup.file_name, t);

      if (saved) {
        setSuccess(
          t("backups.messages.downloaded", {
            fileName: backup.file_name,
          }),
        );
      }
    } catch (requestError) {
      setError(getErrorMessage(requestError, t("backups.errors.download")));
    } finally {
      setDownloading(null);
    }
  };

  const handleDeleteBackup = async () => {
    if (!pendingDelete) return;

    const backup = pendingDelete;
    setDeleting(true);
    setError("");
    setSuccess("");

    try {
      await deleteBackup(backup.file_name);
      setBackups((current) =>
        current.filter((item) => item.file_name !== backup.file_name),
      );
      setSuccess(
        t("backups.messages.deleted", { fileName: backup.file_name }),
      );
      setPendingDelete(null);
    } catch (requestError) {
      setPendingDelete(null);
      setError(getErrorMessage(requestError, t("backups.errors.delete")));
    } finally {
      setDeleting(false);
    }
  };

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
        <Button
          variant="primary"
          loading={creating}
          disabled={loading || Boolean(downloading) || deleting}
          onClick={handleCreateBackup}
        >
          {creating ? t("backups.actions.creating") : t("backups.actions.create")}
        </Button>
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
