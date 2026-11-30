import axios from "axios";

const API_BASE_URL = "http://localhost:8000";

const ACCESS_TOKEN_KEY = "clinic_access_token";
const REFRESH_TOKEN_KEY = "clinic_refresh_token";

const api = axios.create({
  baseURL: API_BASE_URL,
});

// Separate Axios instance.
// Refresh requests must not pass through the main response interceptor.
const refreshClient = axios.create({
  baseURL: API_BASE_URL,
});

let refreshPromise = null;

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
  (response) => response,

  async (error) => {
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

export default api;