import axios from "axios";

import { invoke, isTauri } from "@tauri-apps/api/core";

import {
  getServerBaseUrl,
  normalizeServerUrl,
  saveServerBaseUrl,
} from "../api/api";

const SERVER_URL_KEY = "clinic_server_url";

async function isServerHealthy(serverUrl) {
  try {
    const response = await axios.get(
      `${serverUrl}/health`,
      { timeout: 5000 }
    );

    return response.data?.status === "healthy";
  } catch {
    return false;
  }
}

export async function initializeServerConnection() {
  // Browser development mode
  if (!isTauri()) {
    const serverUrl = getServerBaseUrl();

    if (!serverUrl || !(await isServerHealthy(serverUrl))) {
      throw new Error("Clinic server is not available.");
    }

    return serverUrl;
  }

  // 1. Try the previously saved server
  const savedUrl = localStorage.getItem(SERVER_URL_KEY);

  if (savedUrl) {
    try {
      const normalizedUrl = normalizeServerUrl(savedUrl);

      if (await isServerHealthy(normalizedUrl)) {
        saveServerBaseUrl(normalizedUrl);
        return normalizedUrl;
      }
    } catch (error) {
      console.warn("Saved server is unavailable:", error);
    }
  }

  // 2. Discover a server automatically
  const discoveredUrl = await invoke("discover_clinic_server");

  const normalizedUrl = normalizeServerUrl(discoveredUrl);

  // 3. Verify the discovered server
  if (!(await isServerHealthy(normalizedUrl))) {
    throw new Error("Discovered server is not responding.");
  }

  // 4. Save only after successful verification
  saveServerBaseUrl(normalizedUrl);

  return normalizedUrl;
}