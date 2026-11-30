
import { useState, useEffect, useCallback } from "react";
import * as userService from "../services/userService";

export default function useUserPermissions(userId, enabled = true) {
  const [permissions, setPermissions] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    if (!userId || !enabled) {
      setPermissions(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const result = await userService.fetchUserPermissions(userId);
      setPermissions(result);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        err.message ||
        "Failed to load user permissions",
      );
    } finally {
      setLoading(false);
    }
  }, [userId, enabled]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  
const saveOverrides = useCallback(
    async (overrides, managedPermissionKeys = []) => {
        if (!userId) {
        throw new Error("User ID is required");
        }

        setSaving(true);
        setError(null);

        try {
        // Preserve overrides for backend permissions not managed
        // by the current React interface.
        const managedKeys = new Set(managedPermissionKeys);

        const preservedOverrides = Object.fromEntries(
            Object.entries(permissions?.overrides ?? {}).filter(
            ([key]) => !managedKeys.has(key),
            ),
        );

        const nextOverrides = {
            ...preservedOverrides,
            ...overrides,
        };

        const result = await userService.updateUserPermissions(
            userId,
            nextOverrides,
        );

        setPermissions(result);
        return result;
        } catch (err) {
        setError(
            err.response?.data?.detail ||
            err.message ||
            "Failed to save permissions",
        );
        throw err;
        } finally {
        setSaving(false);
        }
    },
    [userId, permissions?.overrides],
    );


  const deleteOverride = useCallback(
    async (permissionKey) => {
      if (!userId) {
        throw new Error("User ID is required");
      }

      setSaving(true);
      setError(null);

      try {
        const result = await userService.deleteUserPermissionOverride(
          userId,
          permissionKey,
        );

        setPermissions(result);
        return result;
      } catch (err) {
        setError(
          err.response?.data?.detail ||
          err.message ||
          "Failed to reset permission",
        );
        throw err;
      } finally {
        setSaving(false);
      }
    },
    [userId],
  );

  return {
    permissions,
    rolePermissions: permissions?.rolePermissions ?? [],
    overrides: permissions?.overrides ?? {},
    effectivePermissions: permissions?.effectivePermissions ?? [],
    loading,
    saving,
    error,
    saveOverrides,
    deleteOverride,
    refetch: fetchData,
  };
}
