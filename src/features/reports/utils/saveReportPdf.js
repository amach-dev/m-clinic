import { save } from "@tauri-apps/plugin-dialog";
import { writeFile } from "@tauri-apps/plugin-fs";

export async function saveReportPdf(doc, defaultFileName) {
  if (!doc) {
    throw new Error("PDF document is required");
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