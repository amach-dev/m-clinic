import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import Alert from "../../components/ui/Alert";
import Button from "../../components/ui/Button";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import { restoreBackup } from "../../services/backupService";

export default function BackupRestoreControl({
  disabled = false,
  onRestored,
  className,
}) {
  const { t } = useTranslation("settings");
  const inputRef = useRef(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [restoring, setRestoring] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleFileChange = (event) => {
    const file = event.target.files?.[0] ?? null;
    event.target.value = "";
    setError("");
    setSuccess("");

    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".clinicbackup")) {
      setSelectedFile(null);
      setError(t("backups.restore.invalidFile"));
      return;
    }

    setSelectedFile(file);
  };

  const handleRestore = async () => {
    if (!selectedFile || restoring) return;

    setRestoring(true);
    setError("");
    setSuccess("");

    try {
      const restoredBackup = await restoreBackup(selectedFile);
      setSuccess(
        t("backups.restore.success", {
          fileName: restoredBackup.file_name,
          safetyBackupFileName: restoredBackup.safety_backup_file_name,
        }),
      );
      setSelectedFile(null);
      onRestored?.({ silent: true });
    } catch (restoreError) {
      const detail = restoreError.response?.data?.detail;
      const detailMessage = Array.isArray(detail)
        ? detail.map((item) => item?.msg).filter(Boolean).join(", ")
        : detail;

      setError(
        typeof detailMessage === "string" && detailMessage
          ? detailMessage
          : restoreError.message || t("backups.restore.error"),
      );
      setSelectedFile(null);
    } finally {
      setRestoring(false);
    }
  };

  return (
    <div className={className}>
      <input
        ref={inputRef}
        type="file"
        accept=".clinicbackup,application/zip"
        hidden
        onChange={handleFileChange}
      />
      <Button
        variant="secondary"
        loading={restoring}
        disabled={disabled || restoring}
        onClick={() => inputRef.current?.click()}
      >
        {t("backups.restore.button")}
      </Button>

      {error && (
        <Alert variant="danger" title={t("backups.restore.failedTitle")}>
          {error}
        </Alert>
      )}
      {success && (
        <Alert variant="success" title={t("backups.restore.completedTitle")}>
          {success}
        </Alert>
      )}

      <ConfirmDialog
        open={Boolean(selectedFile)}
        onClose={() => {
          if (!restoring) setSelectedFile(null);
        }}
        onConfirm={handleRestore}
        title={t("backups.restore.confirmTitle")}
        description={t("backups.restore.confirmDescription", {
          fileName: selectedFile?.name,
        })}
        confirmText={t("backups.restore.confirm")}
        cancelText={t("backups.restore.cancel")}
        confirmVariant="danger"
        loading={restoring}
      />
    </div>
  );
}
