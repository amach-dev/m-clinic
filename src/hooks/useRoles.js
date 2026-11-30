
import { useState, useEffect, useCallback } from "react";
import * as roleService from "../services/roleService";

export default function useRoles() {
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const result = await roleService.fetchRoles();
      setRoles(result);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        err.message ||
        "Failed to load roles",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return {
    roles,
    loading,
    error,
    refetch: fetchData,
  };
}
