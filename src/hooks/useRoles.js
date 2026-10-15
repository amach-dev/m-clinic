import { useCallback, useEffect, useRef, useState } from "react";

import {
  getRoles,
  getRoleById,
  getPermissions,
  getRolePermissions,
  updateRolePermissions as updateRolePermissionsService,
} from "../services/rolesService";

export default function useRoles() {
  const [roles, setRoles] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [selectedRole, setSelectedRole] = useState(null);
  const [rolePermissionIds, setRolePermissionIds] = useState([]);

  const [loading, setLoading] = useState(true);
  const [loadingPermissions, setLoadingPermissions] = useState(false);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const successTimerRef = useRef(null);
  const errorTimerRef = useRef(null);

  const clearSuccessTimer = useCallback(() => {
    if (successTimerRef.current) {
      clearTimeout(successTimerRef.current);
      successTimerRef.current = null;
    }
  }, []);

  const clearErrorTimer = useCallback(() => {
    if (errorTimerRef.current) {
      clearTimeout(errorTimerRef.current);
      errorTimerRef.current = null;
    }
  }, []);

  const showSuccess = useCallback(() => {
    clearSuccessTimer();
    setSuccess(true);

    successTimerRef.current = setTimeout(() => {
      setSuccess(false);
      successTimerRef.current = null;
    }, 3000);
  }, [clearSuccessTimer]);

  const showError = useCallback(
    (message) => {
      clearErrorTimer();
      setError(message);

      errorTimerRef.current = setTimeout(() => {
        setError(null);
        errorTimerRef.current = null;
      }, 5000);
    },
    [clearErrorTimer],
  );

  const loadRoles = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await getRoles();

      setRoles(data ?? []);
    } catch (err) {
      showError(err?.message || "Failed to load roles");
    } finally {
      setLoading(false);
    }
  }, [showError]);

  const loadPermissions = useCallback(async () => {
    try {
      const data = await getPermissions();

      setPermissions(data ?? []);

      return data ?? [];
    } catch (err) {
      showError(err?.message || "Failed to load permissions");

      throw err;
    }
  }, [showError]);

  useEffect(() => {
    async function loadInitialData() {
      setLoading(true);
      clearErrorTimer();
      setError(null);

      try {
        const [rolesData, permissionsData] = await Promise.all([
          getRoles(),
          getPermissions(),
        ]);

        setRoles(rolesData ?? []);
        setPermissions(permissionsData ?? []);
      } catch (err) {
        showError(err?.message || "Failed to load roles and permissions");
      } finally {
        setLoading(false);
      }
    }

    loadInitialData();
  }, [clearErrorTimer, showError]);

  const loadRole = useCallback(
    async (roleId) => {
      clearErrorTimer();
      setError(null);

      try {
        const role = await getRoleById(roleId);

        setSelectedRole(role);

        return role;
      } catch (err) {
        showError(err?.message || "Failed to load role");

        throw err;
      }
    },
    [clearErrorTimer, showError],
  );

  const loadRolePermissions = useCallback(
    async (roleId) => {
      setLoadingPermissions(true);
      clearErrorTimer();
      setError(null);

      try {
        const data = await getRolePermissions(roleId);

        const ids = (data ?? []).map((permission) => permission.id);

        setRolePermissionIds(ids);

        return data ?? [];
      } catch (err) {
        showError(err?.message || "Failed to load role permissions");

        throw err;
      } finally {
        setLoadingPermissions(false);
      }
    },
    [clearErrorTimer, showError],
  );

  const updateRolePermissions = useCallback(
    async (roleId, permissionIds) => {
      setSaving(true);
      clearErrorTimer();
      setError(null);
      setSuccess(false);
      clearSuccessTimer();

      try {
        await updateRolePermissionsService(roleId, permissionIds);

        setRolePermissionIds([...new Set(permissionIds.map(Number))]);

        await loadRoles();
        showSuccess();

        return true;
      } catch (err) {
        showError(err?.message || "Failed to update role permissions");

        throw err;
      } finally {
        setSaving(false);
      }
    },
    [clearErrorTimer, clearSuccessTimer, loadRoles, showError, showSuccess],
  );

  const clearSelection = useCallback(() => {
    setSelectedRole(null);
    setRolePermissionIds([]);
  }, []);

  const clearError = useCallback(() => {
    setError(null);
    clearErrorTimer();
  }, [clearErrorTimer]);

  const clearStatus = useCallback(() => {
    setError(null);
    setSuccess(false);
    clearErrorTimer();
    clearSuccessTimer();
  }, [clearErrorTimer, clearSuccessTimer]);

  useEffect(() => {
    return () => {
      clearErrorTimer();
      clearSuccessTimer();
    };
  }, [clearErrorTimer, clearSuccessTimer]);

  return {
    roles,
    permissions,

    selectedRole,
    rolePermissionIds,

    loading,
    loadingPermissions,
    saving,
    error,
    success,

    loadRoles,
    loadPermissions,
    loadRole,
    loadRolePermissions,

    updateRolePermissions,

    reload: loadRoles,
    clearSelection,
    clearError,
    clearStatus,
  };
}
