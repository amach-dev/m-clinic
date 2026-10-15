import { useEffect, useState } from "react";
import {
  Navigate,
  Outlet,
  useLocation,
} from "react-router-dom";

import { useAuth } from "../../context/AuthContext";
import { hasUsers } from "../../services/bootstrapService";

export default function ProtectedRoute() {
  const {
    isAuthenticated,
    loading: authLoading,
  } = useAuth();

  const location = useLocation();

  const [initializationLoading, setInitializationLoading] =
    useState(true);

  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    checkInitialization();
  }, []);

  async function checkInitialization() {
    try {
      const usersExist = await hasUsers();

      setInitialized(usersExist);
    } catch (error) {
      console.error(
        "Failed to check application initialization:",
        error,
      );

      setInitialized(false);
    } finally {
      setInitializationLoading(false);
    }
  }

  if (authLoading || initializationLoading) {
    return null;
  }

  if (!initialized) {
    return (
      <Navigate
        to="/setup"
        replace
      />
    );
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    );
  }

  return <Outlet />;
}