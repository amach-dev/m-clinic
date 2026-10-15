import { reportRepo } from "../database/repository/reportRepo.js";

/**
 * Calculates percentage change between current and previous values.
 */
function calculateChange(current, previous) {
  if (previous === 0) {
    return {
      percentage: current > 0 ? null : 0,
      state: current > 0 ? "new" : "stable",
    };
  }

  const percentage = Math.round(
    ((current - previous) / previous) * 100,
  );

  return {
    percentage,
    state:
      percentage > 0
        ? "up"
        : percentage < 0
          ? "down"
          : "stable",
  };
}

/**
 * Returns the previous period with the same duration
 * as the current period.
 *
 * Example:
 * 2026-09-01 → 2026-10-01
 * becomes:
 * 2026-08-01 → 2026-09-01
 */
function getPreviousPeriod({ startDate, endDate }) {
  const start = new Date(`${startDate}T00:00:00Z`);
  const end = new Date(`${endDate}T00:00:00Z`);

  const duration = end.getTime() - start.getTime();

  const previousEnd = new Date(start.getTime());
  const previousStart = new Date(start.getTime() - duration);

  return {
    startDate: previousStart.toISOString().slice(0, 10),
    endDate: previousEnd.toISOString().slice(0, 10),
  };
}

/**
 * Returns patient growth comparison between two periods.
 */
export async function getPatientGrowth(
  currentPeriod,
  previousPeriod,
) {
  const [currentCount, previousCount] = await Promise.all([
    reportRepo.countPatientsByPeriod(currentPeriod),
    reportRepo.countPatientsByPeriod(previousPeriod),
  ]);

  const change = calculateChange(
    currentCount,
    previousCount,
  );

  return {
    currentCount,
    previousCount,
    ...change,
  };
}

/**
 * Returns the main report for a period.
 */
export async function getReports(period) {
  const previousPeriod = getPreviousPeriod(period);

  const [
    currentPatients,
    previousPatients,

    currentAppointments,
    previousAppointments,

    currentVisits,
    previousVisits,

    prescriptions,
    labOrders,

    currentRevenue,
    previousRevenue,

    financial,
    appointmentStatus,
    revenueByDay,
  ] = await Promise.all([
    // Patients
    reportRepo.countPatientsByPeriod(period),
    reportRepo.countPatientsByPeriod(previousPeriod),

    // Appointments
    reportRepo.countAppointmentsByPeriod(period),
    reportRepo.countAppointmentsByPeriod(previousPeriod),

    // Visits
    reportRepo.countVisitsByPeriod(period),
    reportRepo.countVisitsByPeriod(previousPeriod),

    // Clinical activity
    reportRepo.countPrescriptionsByPeriod(period),
    reportRepo.countLabOrdersByPeriod(period),

    // Revenue
    reportRepo.getRevenueByPeriod(period),
    reportRepo.getRevenueByPeriod(previousPeriod),

    // Other report data
    reportRepo.getFinancialSummary(period),
    reportRepo.getAppointmentStatusBreakdown(period),
    reportRepo.getRevenueByDay(period),
  ]);

  return {
    period,

    previousPeriod,

    patients: {
      newPatients: currentPatients,
      change: calculateChange(
        currentPatients,
        previousPatients,
      ),
    },

    appointments: {
      total: currentAppointments,
      change: calculateChange(
        currentAppointments,
        previousAppointments,
      ),
      status: appointmentStatus,
    },

    visits: {
      total: currentVisits,
      change: calculateChange(
        currentVisits,
        previousVisits,
      ),
    },

    prescriptions,

    labOrders,

    revenue: {
      total: currentRevenue,
      change: calculateChange(
        currentRevenue,
        previousRevenue,
      ),
    },

    financial,

    revenueByDay,
  };
}