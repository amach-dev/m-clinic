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

  const visits = data.visits ?? {};
  const appointmentCurrent = data.appointments?.current ?? {};
  const financialSummary = data.financial_summary ?? {};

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

    patientAnalysis: {
      total: Number(data.patient_analysis?.total ?? 0),
      maleCount: Number(data.patient_analysis?.male_count ?? 0),
      femaleCount: Number(data.patient_analysis?.female_count ?? 0),
      ageGroups: (data.patient_analysis?.age_groups ?? []).map((item) => ({
        ageGroup: item.age_group,
        count: Number(item.count ?? 0),
      })),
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
      total: Number(visits.current ?? 0),

      change: normalizeChange(
        visits.change_percentage,
        visits.change_status,
      ),
    },

    doctorPerformance: (
      data.doctor_performance ?? []
    ).map((doctor) => ({
      id: Number(doctor.doctor_id),
      name: doctor.doctor_name ?? "",
      totalAppointments: Number(doctor.total_appointments ?? 0),
      scheduled: Number(doctor.scheduled ?? 0),
      completed: Number(doctor.completed ?? 0),
      cancelled: Number(doctor.cancelled ?? 0),
      noShow: Number(doctor.no_show ?? 0),
      completionRate:
        doctor.completion_rate === null ||
        doctor.completion_rate === undefined
          ? null
          : Number(doctor.completion_rate),
    })),

    revenue: {
      total: Number(data.revenue?.current_amount ?? 0),

      change: normalizeChange(
        data.revenue?.change_percentage,
        data.revenue?.change_status,
      ),
    },

    financial: {
      invoicesCreatedCount: Number(
        financialSummary.invoices_created_count ?? 0,
      ),
      invoicesCreatedAmount: Number(
        financialSummary.invoices_created_amount ?? 0,
      ),
      collectedCount: Number(
        financialSummary.collected_count ?? 0,
      ),
      collectedAmount: Number(
        financialSummary.collected_amount ?? 0,
      ),
      outstandingCount: Number(
        financialSummary.outstanding_count ?? 0,
      ),
      outstandingAmount: Number(
        financialSummary.outstanding_amount ?? 0,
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