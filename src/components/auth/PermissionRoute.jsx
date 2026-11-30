import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function PermissionRoute({ permission }) {
  const { loading, isAuthenticated, can } = useAuth();
  const location = useLocation();

  if (loading) {
    return null;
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

  if (!permission || !can(permission)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <Outlet />;
}