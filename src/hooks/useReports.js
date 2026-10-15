import { useCallback, useEffect, useState } from "react";

import { getReports } from "../services/reportService";

const DEFAULT_PERIOD = {
  startDate: null,
  endDate: null,
};

export default function useReports(period = DEFAULT_PERIOD) {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadReports = useCallback(async () => {
    if (!period?.startDate || !period?.endDate) {
      setReport(null);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const data = await getReports(period);

      setReport(data);
    } catch (err) {
      console.error("Failed to load reports:", err);
      setError(err?.message || "Failed to load reports");
    } finally {
      setLoading(false);
    }
  }, [period?.startDate, period?.endDate]);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  return {
    report,
    loading,
    error,
    reload: loadReports,
  };
}