import { useEffect, useState } from "react";
import {
  Navigate,
  Outlet,
  useLocation,
} from "react-router-dom";

import { useAuth } from "../../context/AuthContext";
import { hasUsers } from "../../services/bootstrapService";

export default function ProtectedRoute({ serverConnected }) {
  const {
    isAuthenticated,
    loading: authLoading,
  } = useAuth();

  const location = useLocation();

  const [initializationLoading, setInitializationLoading] =
    useState(true);

  const [initialized, setInitialized] = useState(false);
  const [initializationChecked, setInitializationChecked] =
    useState(false);

  useEffect(() => {
    let active = true;

    setInitializationChecked(false);

    if (!serverConnected) {
      setInitializationLoading(false);

      return () => {
        active = false;
      };
    }

    setInitializationLoading(true);

    async function checkInitialization() {
      let connectionUnavailable = false;

      try {
        const usersExist = await hasUsers();

        if (active) {
          setInitialized(usersExist);
        }
      } catch (error) {
        if (!error.response) {
          connectionUnavailable = true;
          return;
        }

        console.error(
          "Failed to check application initialization:",
          error,
        );

        if (active) {
          setInitialized(false);
        }
      } finally {
        if (active && !connectionUnavailable) {
          setInitializationLoading(false);
          setInitializationChecked(true);
        }
      }
    }

    checkInitialization();

    return () => {
      active = false;
    };
  }, [serverConnected]);

  if (!serverConnected) {
    return <Outlet />;
  }

  if (authLoading || initializationLoading || !initializationChecked) {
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