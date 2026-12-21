import { useCallback, useEffect, useState } from "react";

import { getReports } from "../services/reportService";
import {
  REALTIME_EVENT_NAME,
  REALTIME_EVENTS,
} from "../constants/realtimeEvents";

const DEFAULT_PERIOD = {
  startDate: null,
  endDate: null,
};

export default function useReports(period = DEFAULT_PERIOD) {
  const startDate = period?.startDate;
  const endDate = period?.endDate;
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadReports = useCallback(async ({ silent = false } = {}) => {
    if (!startDate || !endDate) {
      setReport(null);
      setLoading(false);
      return;
    }

    try {
      if (!silent) {
        setLoading(true);
      }

      setError(null);

      const data = await getReports({ startDate, endDate });

      setReport(data);
    } catch (err) {
      console.error("Failed to load reports:", err);
      setError(err?.message || "Failed to load reports");
    } finally {
      if (!silent) {
        setLoading(false);
      }
    }
  }, [startDate, endDate]);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  useEffect(() => {
    const reportEventTypes = new Set([
      REALTIME_EVENTS.PATIENTS_CREATED,
      REALTIME_EVENTS.PATIENTS_DELETED,
      REALTIME_EVENTS.APPOINTMENTS_CREATED,
      REALTIME_EVENTS.APPOINTMENTS_UPDATED,
      REALTIME_EVENTS.APPOINTMENTS_DELETED,
      REALTIME_EVENTS.DOCTORS_UPDATED,
      REALTIME_EVENTS.BILLINGS_CREATED,
      REALTIME_EVENTS.BILLINGS_UPDATED,
      REALTIME_EVENTS.BILLINGS_PAY,
      REALTIME_EVENTS.PRESCRIPTIONS_CREATED,
      REALTIME_EVENTS.LAB_ORDERS_CREATED,
      REALTIME_EVENTS.VISITS_CREATED,
    ]);

    const handleRealtimeEvent = (event) => {
      if (!reportEventTypes.has(event.detail?.type)) {
        return;
      }

      loadReports({ silent: true });
    };

    window.addEventListener(REALTIME_EVENT_NAME, handleRealtimeEvent);

    return () => {
      window.removeEventListener(
        REALTIME_EVENT_NAME,
        handleRealtimeEvent,
      );
    };
  }, [loadReports]);

  return {
    report,
    loading,
    error,
    reload: loadReports,
  };
}