import { useState, useEffect, useCallback, useRef } from "react";
import * as patientService from "../services/patientService";

export default function usePatients() {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const searchInputRef = useRef(null);
  const [filters, setFilters] = useState({ page: 1, search: "" });

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await patientService.fetchPatientList(filters);
      setPatients(result.patients);
      setTotalCount(result.totalCount);
      setTotalPages(result.totalPages);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchData();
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
  const setPage = (page) => setFilters((prev) => ({ ...prev, page }));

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
