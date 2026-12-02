import { useState, useEffect, useCallback } from "react";
import * as billingService from "../services/billingService";
import {
  REALTIME_EVENT_NAME,
  REALTIME_EVENTS,
} from "../constants/realtimeEvents";

const INITIAL_STATUS = "all";

function normalizeStatus(value) {
  if (!value || value === "All") {
    return "all";
  }

  return value;
}

function normalizePage(value) {
  const page = Number(value);

  if (!Number.isFinite(page) || page < 1) {
    return 1;
  }

  return Math.floor(page);
}

export default function useBilling(initialStatus = INITIAL_STATUS) {
  const [statusFilter, setStatusFilter] = useState(
    normalizeStatus(initialStatus),
  );

  const [page, setPageState] = useState(1);

  const [search, setSearchState] = useState("");
  const [dateFrom, setDateFromState] = useState("");
  const [dateTo, setDateToState] = useState("");

  const [bills, setBills] = useState([]);
  const [summary, setSummary] = useState({
    totalCount: 0,
    totalAmount: 0,
    paidCount: 0,
    paidAmount: 0,
    unpaidCount: 0,
    unpaidAmount: 0,
  });

  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const [totalUnpaid, setTotalUnpaid] = useState(0);
  const [unpaidLength, setUnpaidLength] = useState(0);

  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async ({ silent = false } = {}) => {
    if (!silent) {
      setLoading(true);
    }

    setError(null);

    try {
      const filters = {
        search,
        dateFrom,
        dateTo,
      };

      const [dashboard, billingSummary, unpaidCount] = await Promise.all([
        billingService.fetchBillingDashboard(
          statusFilter,
          page,
          filters,
        ),

        billingService.getBillingSummary({
          dateFrom,
          dateTo,
        }),

        billingService.getUnpaidLength(),
      ]);

      setBills(dashboard.bills ?? []);
      setTotal(Number(dashboard.total ?? 0));
      setTotalPages(Number(dashboard.totalPages ?? 0));
      setTotalUnpaid(Number(dashboard.totalUnpaid ?? 0));

      setSummary({
        totalCount: Number(billingSummary?.totalCount ?? 0),
        totalAmount: Number(billingSummary?.totalAmount ?? 0),
        paidCount: Number(billingSummary?.paidCount ?? 0),
        paidAmount: Number(billingSummary?.paidAmount ?? 0),
        unpaidCount: Number(billingSummary?.unpaidCount ?? 0),
        unpaidAmount: Number(billingSummary?.unpaidAmount ?? 0),
      });

      setUnpaidLength(Number(unpaidCount ?? 0));
    } catch (err) {
      setError(
        err?.message || "Failed to load billing data.",
      );
    } finally {
      if (!silent) {
        setLoading(false);
      }
    }
  }, [
    statusFilter,
    page,
    search,
    dateFrom,
    dateTo,
  ]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    const billingEventTypes = new Set([
      REALTIME_EVENTS.BILLINGS_CREATED,
      REALTIME_EVENTS.BILLINGS_UPDATED,
      REALTIME_EVENTS.BILLINGS_PAY,
    ]);

    const handleRealtimeEvent = (event) => {
      if (!billingEventTypes.has(event.detail?.type)) {
        return;
      }

      fetchData({ silent: true });
    };

    window.addEventListener(REALTIME_EVENT_NAME, handleRealtimeEvent);

    return () => {
      window.removeEventListener(
        REALTIME_EVENT_NAME,
        handleRealtimeEvent,
      );
    };
  }, [fetchData]);

  const changeFilter = useCallback((newStatus) => {
    setStatusFilter(normalizeStatus(newStatus));
    setPageState(1);
  }, []);

  const setPage = useCallback((newPage) => {
    setPageState(normalizePage(newPage));
  }, []);

  const setSearch = useCallback((value) => {
    setSearchState(value ?? "");
    setPageState(1);
  }, []);

  const setDateRange = useCallback((from = "", to = "") => {
    setDateFromState(from ?? "");
    setDateToState(to ?? "");
    setPageState(1);
  }, []);

  const resetFilters = useCallback(() => {
    setStatusFilter(INITIAL_STATUS);
    setSearchState("");
    setDateFromState("");
    setDateToState("");
    setPageState(1);
  }, []);

  const handleMarkPaid = useCallback(
    async (billId) => {
      setActionLoading(true);
      setError(null);

      try {
        await billingService.processPayment(billId);

        await fetchData();
      } catch (err) {
        setError(
          err?.message || "Failed to process payment.",
        );
        throw err;
      } finally {
        setActionLoading(false);
      }
    },
    [fetchData],
  );

  const handleUpdateAmount = useCallback(
    async (billId, amount) => {
      setActionLoading(true);
      setError(null);

      try {
        await billingService.updateBillAmount(
          billId,
          amount,
        );

        await fetchData();
      } catch (err) {
        setError(
          err?.message || "Failed to update billing amount.",
        );
        throw err;
      } finally {
        setActionLoading(false);
      }
    },
    [fetchData],
  );

  return {
    // Data
    bills,
    summary,
    total,
    totalUnpaid,
    unpaidLength,

    // Pagination
    totalPages,
    currentPage: page,
    setPage,

    // Filters
    statusFilter,
    changeFilter,

    search,
    setSearch,

    dateFrom,
    dateTo,
    setDateRange,

    resetFilters,

    // State
    loading,
    actionLoading,
    error,

    // Actions
    handleMarkPaid,
    handleUpdateAmount,

    // Utilities
    refetch: () => fetchData(),
  };
}