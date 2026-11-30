import api from "../api/api";

/**
 * Normalize percentage change and status from API.
 */
function normalizeChange(percentage, status) {
  const normalizedStatus = String(status ?? "").toLowerCase();

  const value =
    percentage === null || percentage === undefined || percentage === ""
      ? null
      : Number(String(percentage).replace("%", ""));

  let state;

  switch (normalizedStatus) {
    case "increased":
    case "increase":
    case "up":
      state = "up";
      break;

    case "decreased":
    case "decrease":
    case "down":
      state = "down";
      break;

    case "new":
      state = "new";
      break;

    case "stable":
    case "unchanged":
    case "no_change":
    case "same":
      state = "stable";
      break;

    default:
      state =
        Number.isFinite(value)
          ? value > 0
            ? "up"
            : value < 0
              ? "down"
              : "stable"
          : "stable";
  }

  return {
    percentage: Number.isFinite(value) ? Math.round(value) : null,
    state,
  };
}

/**
 * Returns the main report for a period.
 */
export async function getReports(period) {
  if (!period?.startDate || !period?.endDate) {
    throw new Error("Report date range is required.");
  }

  const { data } = await api.get("/reports/summary", {
    params: {
      start_date: period.startDate,
      end_date: period.endDate,
    },
  });

  const clinical = data.clinical_activity ?? {};
  const appointmentCurrent = data.appointments?.current ?? {};

  return {
    period: {
      startDate: data.start_date,
      endDate: data.end_date,
    },

    previousPeriod: {
      startDate: data.previous_start_date,
      endDate: data.previous_end_date,
    },

    patients: {
      newPatients: Number(data.patients?.current ?? 0),

      change: normalizeChange(
        data.patients?.change_percentage,
        data.patients?.change_status,
      ),
    },

    appointments: {
      total: Number(appointmentCurrent.total ?? 0),

      change: normalizeChange(
        data.appointments?.change_percentage,
        data.appointments?.change_status,
      ),

      status: [
        {
          status: "Scheduled",
          count: Number(appointmentCurrent.scheduled ?? 0),
        },
        {
          status: "Completed",
          count: Number(appointmentCurrent.completed ?? 0),
        },
        {
          status: "Cancelled",
          count: Number(appointmentCurrent.cancelled ?? 0),
        },
        {
          status: "No Show",
          count: Number(appointmentCurrent.no_show ?? 0),
        },
      ],
    },

    visits: {
      total: Number(clinical.visits?.current ?? 0),

      change: normalizeChange(
        clinical.visits?.change_percentage,
        clinical.visits?.change_status,
      ),
    },

    prescriptions: Number(
      clinical.prescriptions_created ?? 0,
    ),

    labOrders: Number(
      clinical.lab_orders_created ?? 0,
    ),

    revenue: {
      total: Number(data.revenue?.current_amount ?? 0),

      change: normalizeChange(
        data.revenue?.change_percentage,
        data.revenue?.change_status,
      ),
    },

    financial: {
      totalBilled: Number(
        data.financial_summary?.total_amount ?? 0,
      ),

      paid: Number(
        data.financial_summary?.paid_amount ?? 0,
      ),

      outstanding: Number(
        data.financial_summary?.unpaid_amount ?? 0,
      ),
    },

    revenueByDay: (
      data.revenue?.daily_revenue ?? []
    ).map((item) => ({
      date: item.date,
      revenue: Number(item.amount ?? 0),
    })),
  };
}