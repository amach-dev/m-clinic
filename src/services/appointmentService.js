import { appointmentRepo } from "../database/repository/appointmentsRepo";
import { visitRepo } from "../database/repository/visitRepo";
import { prescriptionRepo } from "../database/repository/prescriptionRepo";
import { labOrderRepo } from "../database/repository/labOrderRepo";
import { getByAppointmentId as getBillingByAppointmentId } from "./billingService";
import * as patientService from "./patientService";
import {
  formatTimeString,
  formatDateString,
  formatDateTime,
  formatDateTimeForClinic,
} from "../utils/dateUtils";

import { settingsService } from "./settingsService";
import { SETTINGS_KEYS } from "../constants/settingsKeys";

// Helpers ---------------------------------------------------
function parseTimeToMinutes(timeString) {
  if (!timeString) return null;
  const m = String(timeString)
    .trim()
    .match(/^(\d{1,2}):(\d{2})$/);
  if (!m) return null;
  const hours = Number(m[1]);
  const minutes = Number(m[2]);
  if (Number.isNaN(hours) || Number.isNaN(minutes)) return null;
  return hours * 60 + minutes;
}

function isDateTimeInPast(dateString, timeString) {
  if (!dateString) return false;

  const dateMatch = String(dateString)
    .trim()
    .match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!dateMatch) return false;

  const year = Number(dateMatch[1]);
  const month = Number(dateMatch[2]);
  const day = Number(dateMatch[3]);

  let hours = 0;
  let minutes = 0;

  if (timeString) {
    const t = parseTimeToMinutes(timeString);
    if (t !== null) {
      hours = Math.floor(t / 60);
      minutes = t % 60;
    }
  }

  const appointmentDate = new Date(year, month - 1, day, hours, minutes, 0, 0);

  return appointmentDate.getTime() < Date.now();
}

async function isTimeWithinWorkingHours(timeString) {
  if (!timeString) return false;

  const t = parseTimeToMinutes(timeString);
  if (t === null) return false;

  const startStr = await settingsService.get(SETTINGS_KEYS.WORKING_START);
  const endStr = await settingsService.get(SETTINGS_KEYS.WORKING_END);

  if (!startStr || !endStr) return true; // no configured hours => allow

  const s = parseTimeToMinutes(startStr);
  const e = parseTimeToMinutes(endStr);

  if (s === null || e === null) return true;

  if (s <= e) {
    return t >= s && t <= e;
  }

  // Overnight schedule (e.g. start 22:00, end 06:00)
  return t >= s || t <= e;
}

export async function createAppointment(data) {
  // Business Rule: Default status is always "Scheduled" unless overridden
  const payload = {
    ...data,
    status: data.status || "Scheduled",
  };

  if (isDateTimeInPast(payload.appointmentDate, payload.appointmentTime)) {
    throw new Error("Cannot create an appointment in the past.");
  }

  // Business Rule: Appointment must fall within clinic working hours
  if (!(await isTimeWithinWorkingHours(payload.appointmentTime))) {
    throw new Error("Appointment time is outside clinic working hours.");
  }

  // Business Rule: Prevent double-booking
  const hasConflict = await appointmentRepo.checkConflict(
    payload.appointmentDate,
    payload.appointmentTime,
  );

  if (hasConflict) {
    throw new Error(
      "This time slot is already booked. Please choose another time.",
    );
  }

  return await appointmentRepo.create(payload);
}

export async function updateAppointment(appointmentId, data) {
  if (!appointmentId) {
    throw new Error("Appointment ID is required.");
  }

  const appointment = await appointmentRepo.getById(appointmentId);

  if (!appointment) {
    throw new Error("Appointment not found.");
  }

  const payload = {
    appointmentDate: data.appointmentDate,
    appointmentTime: data.appointmentTime,
    reason: data.reason,
    notes: data.notes || "",
  };

  // Business Rule: Appointment cannot be moved to the past
  if (isDateTimeInPast(payload.appointmentDate, payload.appointmentTime)) {
    throw new Error("Cannot schedule an appointment in the past.");
  }

  // Business Rule: Appointment must fall within clinic working hours
  if (!(await isTimeWithinWorkingHours(payload.appointmentTime))) {
    throw new Error("Appointment time is outside clinic working hours.");
  }

  // Business Rule: Prevent double-booking,
  // while excluding the appointment currently being edited.
  const hasConflict = await appointmentRepo.checkConflict(
    payload.appointmentDate,
    payload.appointmentTime,
    appointmentId,
  );

  if (hasConflict) {
    throw new Error(
      "This time slot is already booked. Please choose another time.",
    );
  }

  return await appointmentRepo.update(appointmentId, payload);
}

export async function changeStatus(appointmentId, newStatus) {
  const validStatuses = ["Scheduled", "Completed", "Cancelled", "No Show"];
  if (!validStatuses.includes(newStatus)) {
    throw new Error("Invalid appointment status.");
  }

  const appointment = await appointmentRepo.getById(appointmentId);

  if (!appointment) {
    throw new Error("Appointment not found.");
  }

  const finalStatuses = ["Completed", "Cancelled", "No Show"];

  if (finalStatuses.includes(appointment.status)) {
    throw new Error(
      `Cannot change status of a ${appointment.status.toLowerCase()} appointment.`,
    );
  }

  return await appointmentRepo.updateStatus(appointmentId, newStatus);
}

export async function removeAppointment(id) {
  const deleted = await appointmentRepo.delete(id);

  if (!deleted) {
    throw new Error("Appointment not found.");
  }

  return true;
}

export async function getAppointmentDetails(appointmentId) {
  if (!appointmentId) {
    throw new Error("Appointment ID is required.");
  }

  const appointment = await appointmentRepo.getById(appointmentId);

  if (!appointment) {
    throw new Error("Appointment not found.");
  }

  const patient = await patientService.getPatientById(appointment.patientId);

  const visit = await visitRepo.getByAppointmentId(appointmentId);

  const prescriptions = visit
    ? await prescriptionRepo.getByVisitId(visit.id)
    : [];
  const labOrders = visit ? await labOrderRepo.getByVisitId(visit.id) : [];

  const billing = await getBillingByAppointmentId(appointmentId);

  return {
    appointment: {
      id: appointment.id,

      appointmentDate: appointment.appointmentDate,
      appointmentTime: appointment.appointmentTime,

      formattedDate: formatDateString(appointment.appointmentDate),
      formattedTime: formatTimeString(appointment.appointmentTime),

      status: appointment.status,
      reason: appointment.reason,
      notes: appointment.notes,

      createdAt: formatDateTimeForClinic(appointment.createdAt),
      updatedAt: formatDateTimeForClinic(appointment.updatedAt),
      completedAt: formatDateTime(appointment.completedAt),
    },

    patient: patient.patient,

    visit: visit
      ? {
          ...visit,
          createdAt: formatDateTimeForClinic(visit.createdAt),
          updatedAt: formatDateTimeForClinic(visit.updatedAt),
        }
      : null,

    prescriptions,
    labOrders,

    billing: billing?.billing ?? null,
  };
}
