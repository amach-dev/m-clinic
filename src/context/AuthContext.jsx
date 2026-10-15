import { createContext, useContext, useEffect, useState } from "react";

import {
  login as loginService,
  getCurrentUser,
} from "../services/authService";

const AuthContext = createContext(null);

const STORAGE_KEY = "clinic_auth_user_id";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    restoreSession();
  }, []);

  async function restoreSession() {
    try {
      const storedUserId = localStorage.getItem(STORAGE_KEY);

      if (!storedUserId) {
        return;
      }

      const currentUser = await getCurrentUser(
        Number(storedUserId),
      );

      if (!currentUser) {
        localStorage.removeItem(STORAGE_KEY);
        return;
      }

      setUser(currentUser);
    } catch (error) {
      console.error(
        "Failed to restore authentication session:",
        error,
      );

      localStorage.removeItem(STORAGE_KEY);
    } finally {
      setLoading(false);
    }
  }

  async function login(username, password) {
    const result = await loginService(username, password);

    if (!result.success) {
      return result;
    }

    setUser(result.user);

    localStorage.setItem(
      STORAGE_KEY,
      String(result.user.id),
    );

    return {
      success: true,
      user: result.user,
    };
  }

  function logout() {
    setUser(null);
    localStorage.removeItem(STORAGE_KEY);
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