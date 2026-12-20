import { useCallback, useEffect, useState } from "react";
import * as doctorService from "../services/doctorService";
import {
  REALTIME_EVENT_NAME,
  REALTIME_EVENTS,
} from "../constants/realtimeEvents";

function getErrorMessage(error) {
  const detail = error.response?.data?.detail;

  if (typeof detail === "string") {
    return detail;
  }

  if (Array.isArray(detail)) {
    return detail.map((item) => item.msg).join(", ");
  }

  return error.message || "An unexpected error occurred.";
}

export default function useDoctors() {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [filters, setFilters] = useState({
    page: 1,
    search: "",
    specialization: "",
  });

  const fetchData = useCallback(
    async ({ silent = false } = {}) => {
      if (!silent) {
        setLoading(true);
      }

      setError(null);

      try {
        const result = await doctorService.fetchDoctorList({
          ...filters,
          limit: 20,
        });

        setDoctors(result.doctors);
        setTotalCount(result.totalCount);
        setTotalPages(result.totalPages);
      } catch (fetchError) {
        setError(getErrorMessage(fetchError));
      } finally {
        if (!silent) {
          setLoading(false);
        }
      }
    },
    [filters],
  );

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    const relevantEvents = new Set([
      REALTIME_EVENTS.DOCTORS_UPDATED,
      REALTIME_EVENTS.DOCTOR_TIME_OFFS_UPDATED,
    ]);
    const handleRealtimeEvent = (event) => {
      if (relevantEvents.has(event.detail?.type)) {
        fetchData({ silent: true });
      }
    };

    window.addEventListener(REALTIME_EVENT_NAME, handleRealtimeEvent);
    return () => {
      window.removeEventListener(REALTIME_EVENT_NAME, handleRealtimeEvent);
    };
  }, [fetchData]);

  const updateFilters = (updates) => {
    setFilters((current) => ({
      ...current,
      ...updates,
      ...(updates.search !== undefined || updates.specialization !== undefined
        ? { page: 1 }
        : {}),
    }));
  };

  const setPage = (page) => {
    setFilters((current) => ({ ...current, page }));
  };

  const executeMutation = useCallback(
    async (operation) => {
      setSaving(true);
      setError(null);

      try {
        const result = await operation();
        await fetchData({ silent: true });
        return result;
      } catch (mutationError) {
        setError(getErrorMessage(mutationError));
        throw mutationError;
      } finally {
        setSaving(false);
      }
    },
    [fetchData],
  );

  return {
    doctors,
    loading,
    saving,
    error,
    totalCount,
    totalPages,
    filters,
    updateFilters,
    setPage,
    createDoctor: (data) =>
      executeMutation(() => doctorService.createDoctor(data)),
    updateDoctor: (doctorId, data) =>
      executeMutation(() => doctorService.updateDoctor(doctorId, data)),
    updateDoctorStatus: (doctorId, isActive) =>
      executeMutation(() =>
        doctorService.updateDoctorStatus(doctorId, isActive),
      ),
    setDoctorUser: (doctorId, userId) =>
      executeMutation(() => doctorService.setDoctorUser(doctorId, userId)),
    refetch: fetchData,
  };
}
