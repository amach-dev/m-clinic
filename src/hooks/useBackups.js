import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import {
  createBackup,
  deleteBackup,
  downloadBackup,
  getBackups,
} from "../services/backupService";
import { saveBackupFile } from "../features/settings/utils/saveBackupFile";
import {
  REALTIME_EVENT_NAME,
  REALTIME_EVENTS,
} from "../constants/realtimeEvents";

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

export default function useBackups() {
  const { t } = useTranslation("settings");
  const [backups, setBackups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [downloading, setDownloading] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadBackups = useCallback(async ({ silent = false } = {}) => {
    if (!silent) {
      setLoading(true);
    }

    setError("");

    try {
      setBackups(await getBackups());
    } catch (requestError) {
      setError(getErrorMessage(requestError, t("backups.errors.load")));
    } finally {
      if (!silent) {
        setLoading(false);
      }
    }
  }, [t]);

  useEffect(() => {
    loadBackups();
  }, [loadBackups]);

  useEffect(() => {
    const handleRealtimeEvent = (event) => {
      if (
        ![
          REALTIME_EVENTS.BACKUPS_CREATED,
          REALTIME_EVENTS.BACKUPS_DELETED,
        ].includes(
          event.detail?.type,
        )
      ) {
        return;
      }

      loadBackups({ silent: true });
    };

    window.addEventListener(REALTIME_EVENT_NAME, handleRealtimeEvent);

    return () => {
      window.removeEventListener(
        REALTIME_EVENT_NAME,
        handleRealtimeEvent,
      );
    };
  }, [loadBackups]);

  const handleCreateBackup = useCallback(async () => {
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
  }, [loadBackups, t]);

  const handleDownload = useCallback(
    async (backup) => {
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
        setError(
          getErrorMessage(requestError, t("backups.errors.download")),
        );
      } finally {
        setDownloading(null);
      }
    },
    [t],
  );

  const handleDeleteBackup = useCallback(async () => {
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
  }, [pendingDelete, t]);

  return {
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
  };
}
