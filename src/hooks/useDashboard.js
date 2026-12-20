import { useState, useEffect, useCallback } from "react";
import * as dashboardService from "../services/dashboardService";
import {
  REALTIME_EVENT_NAME,
  REALTIME_EVENTS,
} from "../constants/realtimeEvents";

export default function useDashboard() {
  const [stats, setStats] = useState(null);
  const [todayAppointments, setTodayAppointments] = useState([]);
  const [recentActivity, setRecentActivity] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadDashboard = useCallback(async ({ silent = false } = {}) => {
    if (!silent) {
      setLoading(true);
    }

    setError(null);

    try {
      const data = await dashboardService.fetchDashboardData();

      setStats(data.stats);
      setTodayAppointments(data.todayAppointments);
      setRecentActivity(data.recentActivity);
    } catch (err) {
      console.error("Dashboard fetch error:", err);

      setError(err.message || "Failed to load dashboard.");

      if (!silent) {
        setStats((prev) => prev || {
          totalPatients: 0,
          upcomingAppointments: 0,
          newPatientsThisMonth: 0,
          completedVisitsThisMonth: 0,
        });

        setTodayAppointments([]);
        setRecentActivity([]);
      }
    } finally {
      if (!silent) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  useEffect(() => {
    const dashboardEventTypes = new Set([
      REALTIME_EVENTS.PATIENTS_CREATED,
      REALTIME_EVENTS.PATIENTS_UPDATED,
      REALTIME_EVENTS.PATIENTS_DELETED,
      REALTIME_EVENTS.APPOINTMENTS_CREATED,
      REALTIME_EVENTS.APPOINTMENTS_UPDATED,
      REALTIME_EVENTS.APPOINTMENTS_DELETED,
      REALTIME_EVENTS.DOCTORS_UPDATED,
      REALTIME_EVENTS.BILLINGS_CREATED,
      REALTIME_EVENTS.BILLINGS_UPDATED,
      REALTIME_EVENTS.BILLINGS_PAY,
      REALTIME_EVENTS.VISITS_CREATED,
      REALTIME_EVENTS.VISITS_UPDATED,
    ]);

    const handleRealtimeEvent = (event) => {
      if (!dashboardEventTypes.has(event.detail?.type)) {
        return;
      }

      loadDashboard({ silent: true });
    };

    window.addEventListener(REALTIME_EVENT_NAME, handleRealtimeEvent);

    return () => {
      window.removeEventListener(
        REALTIME_EVENT_NAME,
        handleRealtimeEvent,
      );
    };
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