import { useState, useEffect, useCallback } from "react";
import * as dashboardService from "../services/dashboardService";

export default function useDashboard() {
  const [stats, setStats] = useState(null);
  const [patientGrowth,setPatientGrowth] = useState(null);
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
      setPatientGrowth(data.patientGrowth);
      setTodayAppointments(data.todayAppointments);
      setRecentActivity(data.recentActivity);
    } catch (err) {
      console.error("Dashboard fetch error:", err); // Check DevTools console for the exact SQL issue
      setError(err.message);
      
      // THE FIX: Provide fallback empty states so the UI renders gracefully 
      // instead of trying to read properties on null
      setStats((prev) => prev || { 
        totalPatients: 0, 
        todayAppointments: 0, 
        monthlyRevenue: 0, 
        pendingBills: 0 
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  return {
    stats,
    patientGrowth,
    todayAppointments,
    recentActivity,
    loading,
    error,
    refetch: loadDashboard,
  };
}