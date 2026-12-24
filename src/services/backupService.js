import api from "../api/api";

function isBackupResponse(backup) {
  return (
    backup !== null &&
    typeof backup === "object" &&
    typeof backup.file_name === "string" &&
    Number.isInteger(backup.file_size_bytes) &&
    typeof backup.created_at === "string"
  );
}

export async function getBackups() {
  const { data } = await api.get("/backups/");

  if (!Array.isArray(data) || !data.every(isBackupResponse)) {
    throw new Error("Invalid backups response");
  }

  return data;
}

export async function createBackup() {
  const { data } = await api.post("/backups/");

  if (
    !data ||
    typeof data.file_name !== "string" ||
    !Number.isInteger(data.file_size_bytes) ||
    typeof data.backup_type !== "string" ||
    typeof data.created_at !== "string"
  ) {
    throw new Error("Invalid backup creation response");
  }

  return data;
}

export async function downloadBackup(fileName) {
  if (typeof fileName !== "string" || !fileName.trim()) {
    throw new Error("Backup file name is required");
  }

  const { data } = await api.get(
    `/backups/${encodeURIComponent(fileName)}/download`,
    { responseType: "blob" },
  );

  return data;
}

export async function deleteBackup(fileName) {
  if (typeof fileName !== "string" || !fileName.trim()) {
    throw new Error("Backup file name is required");
  }

  await api.delete(`/backups/${encodeURIComponent(fileName)}`);
}

export async function restoreBackup(file) {
  if (
    !(file instanceof Blob) ||
    typeof file.name !== "string" ||
    !file.name.toLowerCase().endsWith(".clinicbackup")
  ) {
    throw new Error("A .clinicbackup file is required");
  }

  const formData = new FormData();
  formData.append("file", file, file.name);
  formData.append("confirm_restore", "true");

  // Let Axios set the multipart boundary for FormData.
  const { data } = await api.post("/backups/restore", formData);

  if (
    !data ||
    typeof data.file_name !== "string" ||
    typeof data.safety_backup_file_name !== "string" ||
    typeof data.restored_at !== "string"
  ) {
    throw new Error("Invalid backup restore response");
  }

  return data;
}
