
import { useState, useEffect, useCallback } from "react";
import * as userService from "../services/userService";

function getErrorMessage(error) {
  const detail = error.response?.data?.detail;

  if (typeof detail === "string") {
    return detail;
  }

  if (Array.isArray(detail)) {
    return detail.map((item) => item.msg).join(", ");
  }

  return error.message || "An unexpected error occurred";
}

export default function useUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const result = await userService.fetchUserList({
        page: 1,
        limit: 100,
      });

      setUsers(result.users);
      setTotalCount(result.totalCount);
      setTotalPages(result.totalPages);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const executeMutation = useCallback(
    async (operation) => {
      setSaving(true);
      setError(null);

      try {
        const result = await operation();
        await fetchData();
        return result;
      } catch (err) {
        setError(getErrorMessage(err));
        throw err;
      } finally {
        setSaving(false);
      }
    },
    [fetchData],
  );

  const createUser = useCallback(
    (formData) =>
      executeMutation(() => userService.createUser(formData)),
    [executeMutation],
  );

  const editUser = useCallback(
    (userId, formData) =>
      executeMutation(() => userService.updateUser(userId, formData)),
    [executeMutation],
  );

  const changeUserStatus = useCallback(
    (userId, active) =>
      executeMutation(() =>
        userService.updateUserStatus(userId, active),
      ),
    [executeMutation],
  );

  const changeUserPassword = useCallback(
    (userId, newPassword) =>
      executeMutation(() =>
        userService.updateUserPassword(userId, newPassword),
      ),
    [executeMutation],
  );

  return {
    users,
    loading,
    saving,
    error,
    totalCount,
    totalPages,
    createUser,
    editUser,
    changeUserStatus,
    changeUserPassword,
    refetch: fetchData,
  };
}
