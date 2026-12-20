import api from "../api/api";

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

  const financialSummary = data.financial_summary ?? {};

  return {
    period: {
      startDate: data.start_date,
      endDate: data.end_date,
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