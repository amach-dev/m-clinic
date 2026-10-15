import { dashboardRepo } from "../database/repository/dashboardRepo";
import * as reportService from "./reportService.js";

import {
  formatTimeAgo,
  getRelativeTimeParts,
  formatTimeString,
} from "../utils/dateUtils.js";

import {
  getCurrentPeriod,
  getPreviousPeriod,
} from "../utils/periodUtils.js";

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

// --- Public Service ---
export async function fetchDashboardData() {
  const [
    stats,
    todayAppts,
    activityRows,
  ] = await Promise.all([
    dashboardRepo.getStats(),
    dashboardRepo.getTodayAppointments(),
    dashboardRepo.getRecentActivity(),
  ]);

  const period = getCurrentPeriod();

  const previousPeriod =
    getPreviousPeriod(period);

  const patientGrowth =
    await reportService.getPatientGrowth(
      period,
      previousPeriod,
    );

  return {
    patientGrowth,

    stats,

    todayAppointments: todayAppts.map(
      (apt) => ({
        id: apt.id,
        patientId: apt.patientId,

        time: apt.appointmentTime,

        timeFormatted: formatTimeString(
          apt.appointmentTime,
        ),

        type: apt.reason || null,

        status: apt.status,

        patientName:
          `${apt.firstName} ${apt.lastName}`,
      }),
    ),

    recentActivity: activityRows.map(
      (row) => {
        const translation =
          getActivityTranslation(row.type);

        const personName =
          `${row.firstName} ${row.lastName}`;

        const actionParams = {};

        const detailParams = {
          name: personName,
        };

        if (row.type === "visit") {
          detailParams.diagnosis =
            row.diagnosis || "";
        }

        if (row.type === "payment") {
          detailParams.amount =
            Number(row.amount || 0);
        }

        return {
          id: `activity-${row.date}-${row.type}-${personName}`,

          type: row.type,

          actionKey:
            translation.actionKey,

          actionParams,

          detailKey:
            translation.detailKey,

          detailParams,

          time: getRelativeTimeParts(row.date),
        };
      },
    ),
  };
}