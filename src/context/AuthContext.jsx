import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import {
  login as loginService,
  logout as logoutService,
  getCurrentUser,
  refreshSession,
} from "../services/authService";


import api, {
  getServerBaseUrl,
} from "../api/api";
import {
  REALTIME_CONNECTED_EVENT_NAME,
  REALTIME_DISCONNECTED_EVENT_NAME,
  REALTIME_EVENT_NAME,
} from "../constants/realtimeEvents";
const AuthContext = createContext(null);

const ACCESS_TOKEN_KEY = "clinic_access_token";
const REFRESH_TOKEN_KEY = "clinic_refresh_token";


function saveTokens(accessToken, refreshToken) {
  localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
  localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
}


function clearTokens() {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
}


export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);


  useEffect(() => {
    let mounted = true;

    function handleSessionExpired() {
      if (mounted) {
        setUser(null);
      }
    }

    window.addEventListener(
      "clinic:session-expired",
      handleSessionExpired,
    );

    async function restoreSession() {
  let accessToken = localStorage.getItem(
    ACCESS_TOKEN_KEY,
  );

  const refreshToken = localStorage.getItem(
    REFRESH_TOKEN_KEY,
  );

  if (!refreshToken) {
    clearTokens();

    if (mounted) {
      setLoading(false);
    }

    return;
  }

  try {
    if (!accessToken) {
      const refreshedTokens = await refreshSession(refreshToken);

      saveTokens(
        refreshedTokens.accessToken,
        refreshedTokens.refreshToken,
      );
      accessToken = refreshedTokens.accessToken;
    }

    const currentUser = await getCurrentUser(
      accessToken,
    );

    if (!currentUser) {
      clearTokens();

      if (mounted) {
        setUser(null);
      }

      return;
    }

    if (mounted) {
      setUser(currentUser);
    }

  } catch (error) {
    console.error(
      "Failed to restore authentication session:",
      error,
    );

    if (error.response?.status === 401) {
      clearTokens();
    }

    if (mounted) {
      setUser(null);
    }

  } finally {
    if (mounted) {
      setLoading(false);
    }
  }
}

    restoreSession();

    return () => {
      mounted = false;

      window.removeEventListener(
        "clinic:session-expired",
        handleSessionExpired,
      );
    };
  }, []);


  // Manage one WebSocket connection per authenticated user.
useEffect(() => {
  const userId = user?.id;

  if (!userId) {
    return;
  }

  let disposed = false;
  let socket = null;

  let reconnectTimer = null;
  let heartbeatTimer = null;

  let reconnectDelay = 3000;

  function scheduleReconnect() {
    if (disposed || reconnectTimer !== null) {
      return;
    }

    reconnectTimer = window.setTimeout(() => {
      reconnectTimer = null;
      connect();
    }, reconnectDelay);

    // Gradually increase delay, up to 30 seconds.
    reconnectDelay = Math.min(
      reconnectDelay * 2,
      30000
    );
  }

  async function connect() {
    try {
      // Request a fresh WebSocket ticket using Axios.
      const response = await api.post("/realtime/ticket");

      if (disposed) {
        return;
      }

      const serverUrl = getServerBaseUrl();

      if (!serverUrl) {
        throw new Error("Server address is not configured.");
      }

      const wsUrl = new URL("/realtime/ws", serverUrl);

      wsUrl.protocol =
        wsUrl.protocol === "https:"
          ? "wss:"
          : "ws:";

      wsUrl.searchParams.set(
        "ticket",
        response.data.ticket
      );

      const currentSocket = new WebSocket(
        wsUrl.toString()
      );

      socket = currentSocket;

      currentSocket.onopen = () => {
        if (disposed) {
          currentSocket.close();
          return;
        }

        reconnectDelay = 3000;

        // Keep the connection alive.
        heartbeatTimer = window.setInterval(() => {
          if (
            currentSocket.readyState === WebSocket.OPEN
          ) {
            currentSocket.send("ping");
          }
        }, 25000);

        window.dispatchEvent(
          new Event(REALTIME_CONNECTED_EVENT_NAME)
        );
      };

      currentSocket.onmessage = (event) => {
        if (event.data === "pong") {
          return;
        }

        try {
          const realtimeEvent = JSON.parse(event.data);

          window.dispatchEvent(
            new CustomEvent(REALTIME_EVENT_NAME, {
              detail: realtimeEvent,
            })
          );
        } catch {
          console.warn(
            "Invalid realtime event received:",
            event.data
          );
        }
      };

      currentSocket.onclose = () => {
        if (socket === currentSocket) {
          socket = null;
        }

        if (heartbeatTimer !== null) {
          clearInterval(heartbeatTimer);
          heartbeatTimer = null;
        }

        if (!disposed) {
          window.dispatchEvent(
            new Event(REALTIME_DISCONNECTED_EVENT_NAME)
          );

          scheduleReconnect();
        }
      };

      currentSocket.onerror = () => {
        currentSocket.close();
      };

    } catch (error) {
      console.warn(
        "Realtime connection failed:",
        error
      );

      scheduleReconnect();
    }
  }

  connect();

  return () => {
    disposed = true;

    if (reconnectTimer !== null) {
      clearTimeout(reconnectTimer);
    }

    if (heartbeatTimer !== null) {
      clearInterval(heartbeatTimer);
    }

    if (socket) {
      socket.close();
      socket = null;
    }
  };

}, [user?.id]);

  async function login(username, password) {
  clearTokens();

  const result = await loginService(username, password);

  if (!result.success) {
    return result;
  }

  if (!result.accessToken || !result.refreshToken) {
    return {
      success: false,
      error: "Authentication tokens were not returned",
    };
  }

  saveTokens(
    result.accessToken,
    result.refreshToken,
  );

  setUser(result.user);

  return {
    success: true,
    user: result.user,
  };
}


  async function logout() {
    const refreshToken = localStorage.getItem(
      REFRESH_TOKEN_KEY,
    );

    // End the local session immediately.
    setUser(null);
    clearTokens();

    // Revoke the session on the backend.
    if (refreshToken) {
      try {
        await logoutService(refreshToken);
      } catch (error) {
        console.error(
          "Failed to revoke session on the server:",
          error,
        );
      }
    }
  }


  // Update the authenticated user's data without losing
  // existing properties such as effective permissions.
  function updateUser(updates) {
    setUser((currentUser) => {
      if (!currentUser) {
        return currentUser;
      }

      return {
        ...currentUser,
        ...updates,
      };
    });
  }


  function can(permission) {
    if (!user || !permission) {
      return false;
    }

    return user.permissions?.includes(permission) ?? false;
  }


  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        login,
        logout,
        updateUser,
        can,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}


export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside an AuthProvider",
    );
  }

  return context;
}