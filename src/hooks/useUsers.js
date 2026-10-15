import { useCallback, useEffect, useState } from "react";

import {
  getUsers,
  createUser as createUserService,
  updateUser as updateUserService,
  changeUserPassword as changeUserPasswordService,
  deactivateUser as deactivateUserService,
  activateUser as activateUserService,
} from "../services/usersService";

import { getRoles } from "../services/rolesService";

export default function useUsers() {
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState(null);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const [usersData, rolesData] = await Promise.all([
        getUsers(),
        getRoles(),
      ]);

      setUsers(usersData ?? []);
      setRoles(rolesData ?? []);
    } catch (err) {
      setError(
        err?.message || "Failed to load users and roles",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const createUser = useCallback(
    async (values) => {
      setSaving(true);
      setError(null);

      try {
        await createUserService(values);
        await loadUsers();
      } catch (err) {
        setError(
          err?.message || "Failed to create user",
        );
        throw err;
      } finally {
        setSaving(false);
      }
    },
    [loadUsers],
  );

  const updateUser = useCallback(
    async (values) => {
      setSaving(true);
      setError(null);

      try {
        await updateUserService(values);
        await loadUsers();
      } catch (err) {
        setError(
          err?.message || "Failed to update user",
        );
        throw err;
      } finally {
        setSaving(false);
      }
    },
    [loadUsers],
  );

  const changeUserPassword = useCallback(
    async (userId, password) => {
      setSaving(true);
      setError(null);

      try {
        await changeUserPasswordService(
          userId,
          password,
        );
      } catch (err) {
        setError(
          err?.message || "Failed to change password",
        );
        throw err;
      } finally {
        setSaving(false);
      }
    },
    [],
  );

  const deactivateUser = useCallback(
    async (userId) => {
      setSaving(true);
      setError(null);

      try {
        await deactivateUserService(userId);
        await loadUsers();
      } catch (err) {
        setError(
          err?.message ||
            "Failed to deactivate user",
        );
        throw err;
      } finally {
        setSaving(false);
      }
    },
    [loadUsers],
  );

  const activateUser = useCallback(
    async (userId) => {
      setSaving(true);
      setError(null);

      try {
        await activateUserService(userId);
        await loadUsers();
      } catch (err) {
        setError(
          err?.message ||
            "Failed to activate user",
        );
        throw err;
      } finally {
        setSaving(false);
      }
    },
    [loadUsers],
  );

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    users,
    roles,

    loading,
    saving,
    error,

    createUser,
    updateUser,
    changeUserPassword,
    deactivateUser,
    activateUser,

    reload: loadUsers,
    clearError,
  };
}