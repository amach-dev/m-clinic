import { useState, useEffect, useCallback, useRef } from "react";
import * as patientService from "../services/patientService";
import {
  REALTIME_EVENT_NAME,
  REALTIME_EVENTS,
} from "../constants/realtimeEvents";

export default function usePatients() {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const searchInputRef = useRef(null);
  const [filters, setFilters] = useState({ page: 1, search: "" });

  const fetchData = useCallback(async ({ silent = false } = {}) => {
    if (!silent) {
      setLoading(true);
    }

    setError(null);

    try {
      const result = await patientService.fetchPatientList(filters);

      setPatients(result.patients);
      setTotalCount(result.totalCount);
      setTotalPages(result.totalPages);

    } catch (err) {
      setError(err.message);

    } finally {
      if (!silent) {
        setLoading(false);
      }
    }
  }, [filters]);

  // Initial loading and filter changes
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Listen for patient changes from other computers
  useEffect(() => {
    const patientEventTypes = new Set([
      REALTIME_EVENTS.PATIENTS_CREATED,
      REALTIME_EVENTS.PATIENTS_UPDATED,
      REALTIME_EVENTS.PATIENTS_DELETED,
    ]);

    const handleRealtimeEvent = (event) => {
      if (!patientEventTypes.has(event.detail?.type)) {
        return;
      }

      // Refresh data without showing the main loading screen.
      fetchData({ silent: true });
    };

    window.addEventListener(
      REALTIME_EVENT_NAME,
      handleRealtimeEvent
    );

    return () => {
      window.removeEventListener(
        REALTIME_EVENT_NAME,
        handleRealtimeEvent
      );
    };
  }, [fetchData]);

  const updateFilters = (updates) => {
    setFilters((prev) => ({
      ...prev,
      ...(updates.search !== undefined
        ? { search: updates.search, page: 1 }
        : {}),
      ...updates,
    }));
  };

  const setPage = (page) => {
    setFilters((prev) => ({ ...prev, page }));
  };

  const addPatient = async (formData) => {
    await patientService.createPatient(formData);
    fetchData();
  };

  const deletePatient = async (id) => {
    await patientService.removePatient(id);
    fetchData();
  };

  return {
    patients,
    loading,
    error,
    totalCount,
    totalPages,
    filters,
    currentPage: filters.page,
    updateFilters,
    setPage,
    addPatient,
    deletePatient,
    refetch: fetchData,
    searchInputRef,
  };
}