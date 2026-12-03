import axios from "axios";
import { isTauri } from "@tauri-apps/api/core";
import {
  SERVER_CONNECTED_EVENT_NAME,
  SERVER_DISCONNECTED_EVENT_NAME,
} from "../constants/serverConnectionEvents";

const SERVER_URL_KEY = "clinic_server_url";

// localhost يُستخدم في بيئة التطوير فقط.
const DEVELOPMENT_API_URL = import.meta.env.DEV
  ? "http://localhost:8000"
  : null;

export function normalizeServerUrl(value) {
  const input = String(value || "").trim();

  if (!input) {
    throw new Error("Server address is required.");
  }

  let url;

  try {
    url = new URL(input);
  } catch {
    throw new Error("Invalid server address.");
  }

  if (!["http:", "https:"].includes(url.protocol)) {
    throw new Error("Server URL must use HTTP or HTTPS.");
  }

  if (
    url.username ||
    url.password ||
    url.search ||
    url.hash
  ) {
    throw new Error("Invalid server address format.");
  }

  if (url.pathname !== "/" && url.pathname !== "") {
    throw new Error("Server URL must not contain an API path.");
  }

  return url.origin;
}

export function getServerBaseUrl() {
  const savedUrl = localStorage.getItem(SERVER_URL_KEY);

  if (savedUrl) {
    try {
      return normalizeServerUrl(savedUrl);
    } catch {
      return null;
    }
  }

  // Browser: derive API host from the frontend host.
  if (!isTauri() && typeof window !== "undefined") {
    const protocol =
      window.location.protocol === "https:"
        ? "https:"
        : "http:";

    const hostname = window.location.hostname;
    const port = import.meta.env.VITE_API_PORT?.trim() || "8000";

    return normalizeServerUrl(
      `${protocol}//${hostname}:${port}`
    );
  }

  // Tauri development fallback.
  return DEVELOPMENT_API_URL;
}

const ACCESS_TOKEN_KEY = "clinic_access_token";
const REFRESH_TOKEN_KEY = "clinic_refresh_token";

const api = axios.create();

const refreshClient = axios.create();

let refreshPromise = null;

function notifyServerConnected() {
  window.dispatchEvent(new Event(SERVER_CONNECTED_EVENT_NAME));
}

function notifyServerDisconnected(error) {
  if (!error.response && error.code !== "ERR_CANCELED") {
    window.dispatchEvent(new Event(SERVER_DISCONNECTED_EVENT_NAME));
  }
}

function getAccessToken() {
  return localStorage.getItem(ACCESS_TOKEN_KEY);
}

function getRefreshToken() {
  return localStorage.getItem(REFRESH_TOKEN_KEY);
}

function saveTokens(accessToken, refreshToken) {
  localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
  localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
}

function clearTokens() {
  const hadTokens = Boolean(
    getAccessToken() || getRefreshToken()
  );

  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);

  // Notify AuthContext only when a session actually existed.
  if (hadTokens) {
    window.dispatchEvent(
      new Event("clinic:session-expired")
    );
  }
}

export function saveServerBaseUrl(value) {
  const newUrl = normalizeServerUrl(value);
  const previousUrl = getServerBaseUrl();

  // عند تغيير الخادم يجب عدم استخدام Tokens الخادم السابق.
  if (previousUrl && previousUrl !== newUrl) {
    clearTokens();
  }

  localStorage.setItem(SERVER_URL_KEY, newUrl);

  return newUrl;
}

function setAuthorization(config, token) {
  config.headers = config.headers || {};

  if (typeof config.headers.set === "function") {
    config.headers.set("Authorization", `Bearer ${token}`);
  } else {
    config.headers.Authorization = `Bearer ${token}`;
  }
}

function isRefreshExcluded(config) {
  const url = (config.url || "").split("?")[0];

  return [
    "/auth/login",
    "/auth/refresh",
    "/auth/setup",
    "/auth/setup-status",
  ].some((path) => url === path || url.endsWith(path));
}

function refreshAccessToken() {
  if (!refreshPromise) {
    const refreshToken = getRefreshToken();

    if (!refreshToken) {
      return Promise.reject(new Error("Refresh token is required"));
    }

    refreshPromise = refreshClient
      .post("/auth/refresh", {
        refresh_token: refreshToken,
      })
      .then(({ data }) => {
        if (!data.access_token || !data.refresh_token) {
          throw new Error("Invalid token refresh response");
        }

        saveTokens(data.access_token, data.refresh_token);
        return data.access_token;
      })
      .catch((refreshError) => {
        if (refreshError.response?.status === 401) {
          clearTokens();
        }

        throw refreshError;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
}

function getAuthorizationToken(config) {
  const authorization =
    config.headers?.get?.("Authorization") ||
    config.headers?.Authorization ||
    config.headers?.authorization;

  return typeof authorization === "string"
    ? authorization.replace(/^Bearer\s+/i, "")
    : undefined;
}

// Attach the current Access Token, refreshing first when it is missing.
api.interceptors.request.use(
  async (config) => {
    const serverUrl = getServerBaseUrl();

    if (!serverUrl) {
      const error = new Error(
        "Server address is not configured. Please configure the clinic server."
      );
      notifyServerDisconnected(error);
      throw error;
    }

    config.baseURL = serverUrl;


    if (isRefreshExcluded(config)) {
      return config;
    }

    let token = getAccessToken();

    if (!token && !getAuthorizationToken(config) && getRefreshToken()) {
      token = await refreshAccessToken();
    }

    if (token) {
      setAuthorization(config, token);
    }

    return config;
  },
  (error) => Promise.reject(error)
);


// Automatically refresh expired Access Tokens.
api.interceptors.response.use(
  (response) => {
    notifyServerConnected();
    return response;
  },

  async (error) => {
    if (error.response) {
      notifyServerConnected();
    } else {
      notifyServerDisconnected(error);
    }

    const originalRequest = error.config;

    if (!originalRequest) {
      return Promise.reject(error);
    }

    // Only handle unauthorized responses.
    if (error.response?.status !== 401) {
      return Promise.reject(error);
    }

    // Do not refresh login, setup, or refresh requests.
    if (isRefreshExcluded(originalRequest)) {
      return Promise.reject(error);
    }

    // Prevent an infinite retry loop.
    if (originalRequest._retry) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    const currentAccessToken = getAccessToken();
    const requestAccessToken = getAuthorizationToken(originalRequest);

    // Another request may already have refreshed the token.
    if (
      currentAccessToken &&
      requestAccessToken &&
      currentAccessToken !== requestAccessToken
    ) {
      setAuthorization(originalRequest, currentAccessToken);
      return api(originalRequest);
    }

    if (!getRefreshToken()) {
      clearTokens();
      return Promise.reject(error);
    }

    try {
      const newAccessToken = await refreshAccessToken();

      setAuthorization(
        originalRequest,
        newAccessToken
      );

      // Retry the original request exactly once.
      return api(originalRequest);

    } catch (refreshError) {
      return Promise.reject(refreshError);
    }
  }
);

refreshClient.interceptors.response.use(
  (response) => {
    notifyServerConnected();
    return response;
  },
  (error) => {
    if (error.response) {
      notifyServerConnected();
    } else {
      notifyServerDisconnected(error);
    }

    return Promise.reject(error);
  }
);

refreshClient.interceptors.request.use(
  (config) => {
    const serverUrl = getServerBaseUrl();

    if (!serverUrl) {
      const error = new Error("Server address is not configured.");
      notifyServerDisconnected(error);
      throw error;
    }

    config.baseURL = serverUrl;

    return config;
  },
  (error) => Promise.reject(error)
);


export default api;