import api from "../api/api";

import {
  getRelativeTimeParts,
  formatTimeString,
} from "../utils/dateUtils";

function getActivityTranslation(type) {
  switch (type) {
    case "visit":
      return {
        actionKey: "activity.actions.visitCompleted",
        detailKey: "activity.details.visit",
      };

    case "payment":
      return {
        actionKey: "activity.actions.paymentReceived",
        detailKey: "activity.details.payment",
      };

    case "registered":
      return {
        actionKey: "activity.actions.patientRegistered",
        detailKey: "activity.details.patient",
      };

    default:
      return {
        actionKey: "activity.actions.updated",
        detailKey: "activity.details.patient",
      };
  }
}

export async function fetchDashboardData() {
  const { data } = await api.get("/dashboard/summary");

  const stats = data.stats ?? {};

  return {
    stats: {
      totalPatients: Number(stats.total_patients ?? 0),
      upcomingAppointments: Number(stats.upcoming_appointments ?? 0),
      newPatientsThisMonth: Number(
        stats.new_patients_this_month ?? 0
      ),
      completedVisitsThisMonth: Number(
        stats.completed_visits_this_month ?? 0
      ),
    },

    todayAppointments: (data.today_appointments ?? []).map(
      (apt) => ({
        id: apt.id,
        patientId: apt.patient_id,

        time: apt.appointment_time,

        timeFormatted: formatTimeString(
          apt.appointment_time
        ),

        doctorName: apt.doctor?.full_name || null,
        status: apt.status,

        patientName: [
          apt.first_name,
          apt.last_name,
        ].filter(Boolean).join(" "),
      })
    ),

    recentActivity: (data.recent_activity ?? []).map(
      (row) => {
        const translation = getActivityTranslation(row.type);

        const personName = [
          row.first_name,
          row.last_name,
        ].filter(Boolean).join(" ");

        const detailParams = {
          name: personName,
        };

        if (row.type === "visit") {
          detailParams.diagnosis = row.diagnosis || "";
        }

        if (row.type === "payment") {
          detailParams.amount = Number(row.amount ?? 0);
        }

        return {
          id: `activity-${row.date}-${row.type}-${personName}`,

          type: row.type,

          actionKey: translation.actionKey,
          actionParams: {},

          detailKey: translation.detailKey,
          detailParams,

          time: getRelativeTimeParts(row.date),
        };
      }
    ),
  };
}