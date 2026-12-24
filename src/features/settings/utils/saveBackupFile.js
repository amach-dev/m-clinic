import { save } from "@tauri-apps/plugin-dialog";
import { writeFile } from "@tauri-apps/plugin-fs";
import { isTauri } from "@tauri-apps/api/core";

export async function saveBackupFile(blob, fileName, t) {
  if (!(blob instanceof Blob) || !fileName) {
    throw new Error("Backup file data is invalid");
  }

  if (!isTauri()) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
    return true;
  }

  const filePath = await save({
    title: t("backups.downloadDialogTitle"),
    defaultPath: fileName,
    filters: [
      {
        name: t("backups.fileType"),
        extensions: [fileName.toLowerCase().endsWith(".sql") ? "sql" : "clinicbackup"],
      },
    ],
  });

  if (!filePath) return false;

  await writeFile(filePath, new Uint8Array(await blob.arrayBuffer()));
  return true;
}
