import { useState, useEffect, useCallback } from "react";
import * as dashboardService from "../services/dashboardService";

export default function useDashboard() {
  const [stats, setStats] = useState(null);
  const [todayAppointments, setTodayAppointments] = useState([]);
  const [recentActivity, setRecentActivity] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await dashboardService.fetchDashboardData();

      setStats(data.stats);
      setTodayAppointments(data.todayAppointments);
      setRecentActivity(data.recentActivity);
    } catch (err) {
      console.error("Dashboard fetch error:", err);

      setError(err.message || "Failed to load dashboard.");

      setStats((prev) => prev || {
        totalPatients: 0,
        todayAppointments: 0,
        newPatientsThisMonth: 0,
        completedVisitsThisMonth: 0,
      });

      setTodayAppointments([]);
      setRecentActivity([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  return {
    stats,
    todayAppointments,
    recentActivity,
    loading,
    error,
    refetch: loadDashboard,
  };
}