import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import Alert from "../../components/ui/Alert";
import Button from "../../components/ui/Button";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import api from "../../api/api";

export default function BackupRestoreControl({ disabled = false, onRestored, className }) {
  const { i18n } = useTranslation("settings");
  const inputRef = useRef(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [restoring, setRestoring] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const isFrench = (i18n.resolvedLanguage || i18n.language || "en").startsWith("fr");

  const handleFileChange = (event) => {
    const file = event.target.files?.[0] ?? null;
    event.target.value = "";
    setError("");
    setSuccess("");

    if (!file) return;
    if (!file.name.toLowerCase().endsWith(".sql")) {
      setError(
        isFrench
          ? "Sélectionnez un fichier de sauvegarde SQL (.sql)."
          : "Select a SQL backup file (.sql).",
      );
      return;
    }

    setSelectedFile(file);
  };

  const handleRestore = async () => {
    if (!selectedFile) return;

    setRestoring(true);
    setError("");
    setSuccess("");

    try {
      const formData = new FormData();
      formData.append("file", selectedFile, selectedFile.name);
      formData.append("confirm_restore", "true");

      const { data } = await api.post("/backups/restore", formData);
      if (
        !data ||
        typeof data.safety_backup_file_name !== "string" ||
        typeof data.file_name !== "string"
      ) {
        throw new Error("Invalid backup restore response.");
      }

      setSuccess(
        isFrench
          ? `Sauvegarde restaurée : ${data.file_name}. Copie de sécurité : ${data.safety_backup_file_name}.`
          : `Restored ${data.file_name}. Safety copy: ${data.safety_backup_file_name}.`,
      );
      setSelectedFile(null);
      onRestored?.({ silent: true });
    } catch (restoreError) {
      const detail = restoreError.response?.data?.detail;
      setError(
        typeof detail === "string"
          ? detail
          : restoreError.message ||
            (isFrench
              ? "Impossible de restaurer cette sauvegarde."
              : "Unable to restore this backup."),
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
        accept=".sql,application/sql"
        hidden
        onChange={handleFileChange}
      />
      <Button
        variant="secondary"
        disabled={disabled || restoring}
        onClick={() => inputRef.current?.click()}
      >
        {isFrench ? "Restaurer depuis un fichier" : "Restore from file"}
      </Button>

      {error && (
        <Alert variant="danger" title={isFrench ? "Échec de la restauration" : "Restore failed"}>
          {error}
        </Alert>
      )}
      {success && (
        <Alert variant="success" title={isFrench ? "Restauration terminée" : "Restore completed"}>
          {success}
        </Alert>
      )}

      <ConfirmDialog
        open={Boolean(selectedFile)}
        onClose={() => {
          if (!restoring) setSelectedFile(null);
        }}
        onConfirm={handleRestore}
        title={isFrench ? "Remplacer la base de données ?" : "Replace the current database?"}
        description={
          isFrench
            ? `Le fichier ${selectedFile?.name} remplacera les données actuelles. Une copie de sécurité sera créée sur le serveur avant la restauration.`
            : `${selectedFile?.name} will replace the current database. A safety backup will be created on the server before restoring.`
        }
        confirmText={isFrench ? "Restaurer" : "Restore"}
        cancelText={isFrench ? "Annuler" : "Cancel"}
        confirmVariant="danger"
        loading={restoring}
      />
    </div>
  );
}
