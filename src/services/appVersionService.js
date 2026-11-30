import { getVersion } from "@tauri-apps/api/app";
import { isTauri } from "@tauri-apps/api/core";
import packageInfo from "../../package.json";

export const getCurrentAppVersion = async () => {
  const fallbackVersion = packageInfo.version?.trim() || null;

  if (!isTauri()) {
    return fallbackVersion;
  }

  try {
    return await getVersion();
  } catch (error) {
    console.warn("Unable to retrieve Tauri app version:", error);
    return fallbackVersion;
  }
};