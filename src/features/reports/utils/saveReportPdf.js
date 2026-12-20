import { save } from "@tauri-apps/plugin-dialog";
import { writeFile } from "@tauri-apps/plugin-fs";
import { isTauri } from "@tauri-apps/api/core";

export async function saveReportPdf(doc, defaultFileName) {
  if (!doc) {
    throw new Error("PDF document is required");
  }

  if (!isTauri()) {
    const blob = doc.output("blob");
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = defaultFileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    return true;
  }

  const filePath = await save({
    title: "Save Report as PDF",
    defaultPath: defaultFileName,
    filters: [
      {
        name: "PDF",
        extensions: ["pdf"],
      },
    ],
  });

  // User cancelled the dialog.
  if (!filePath) {
    return false;
  }

  const pdfArrayBuffer = doc.output("arraybuffer");

  const pdfBytes = new Uint8Array(pdfArrayBuffer);

  await writeFile(filePath, pdfBytes);

  return true;
}