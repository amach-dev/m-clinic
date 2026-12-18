import api from "../api/api";
import {
  beginLocalEntityAction,
  completeLocalEntityAction,
  failLocalEntityAction,
} from "./realtimeToastService";
import { REALTIME_EVENTS } from "../constants/realtimeEvents";

import {
  formatTimeString,
  formatDateString,
  formatDateTime,
  formatDateTimeForClinic,
} from "../utils/dateUtils";


function calculatePatientAge(birthDate) {
  if (!birthDate) return null;

  const match = String(birthDate).match(
    /^(\d{4})-(\d{2})-(\d{2})$/
  );

  if (!match) return null;

  const [, y, m, d] = match;
  const birth = new Date(Number(y), Number(m) - 1, Number(d));
  const today = new Date();

  if (birth > today) return null;

  const days = Math.floor(
    (
      new Date(today.getFullYear(), today.getMonth(), today.getDate()) -
      birth
    ) / 86400000
  );

  if (days < 30) {
    return { value: days, unit: "day" };
  }

  let months =
    (today.getFullYear() - birth.getFullYear()) * 12 +
    today.getMonth() - birth.getMonth();

  if (today.getDate() < birth.getDate()) {
    months--;
  }

  if (months < 12) {
    return { value: months, unit: "month" };
  }

  let years = today.getFullYear() - birth.getFullYear();

  if (
    today.getMonth() < birth.getMonth() ||
    (
      today.getMonth() === birth.getMonth() &&
      today.getDate() < birth.getDate()
    )
  ) {
    years--;
  }

  return { value: years, unit: "year" };
}



export async function createAppointment(data) {
  const payload = {
    patient_id: Number(data.patientId),
    doctor_id: Number(data.doctorId),
    appointment_date: data.appointmentDate,
    appointment_time: data.appointmentTime,
    reason: data.reason || null,
    notes: data.notes ?? null,
  };
  const creationOperation = beginLocalEntityAction(
    REALTIME_EVENTS.APPOINTMENTS_CREATED,
  );

  try {
    const { data: created } = await api.post(
      "/appointments/",
      payload
    );

    completeLocalEntityAction(
      REALTIME_EVENTS.APPOINTMENTS_CREATED,
      creationOperation,
      created.id,
    );

    return {
      id: created.id,
      patientId: created.patient_id,
      doctorId: created.doctor_id,
      appointmentDate: created.appointment_date,
      appointmentTime: created.appointment_time,
      status: created.status,
      reason: created.reason,
      notes: created.notes,
      createdAt: created.created_at,
      completedAt: created.completed_at,
      updatedAt: created.updated_at,
    };
  } catch (error) {
    failLocalEntityAction(
      REALTIME_EVENTS.APPOINTMENTS_CREATED,
      creationOperation,
    );
    const detail = error.response?.data?.detail;

    const message =
      typeof detail === "string"
        ? detail
        : Array.isArray(detail)
          ? detail.map((item) => item.msg).join(", ")
          : "Failed to create appointment.";

    throw new Error(message);
  }
}

export async function updateAppointment(appointmentId, data) {
  if (!appointmentId) {
    throw new Error("Appointment ID is required.");
  }

  const payload = {};

  if ("appointmentDate" in data) {
    payload.appointment_date = data.appointmentDate;
  }

  if ("doctorId" in data) {
    payload.doctor_id =
      data.doctorId === null ? null : Number(data.doctorId);
  }

  if ("appointmentTime" in data) {
    payload.appointment_time = data.appointmentTime;
  }

  if ("reason" in data) {
    payload.reason = data.reason ?? null;
  }

  if ("notes" in data) {
    payload.notes = data.notes ?? "";
  }

  if (Object.keys(payload).length === 0) {
    throw new Error("At least one field must be provided.");
  }

  try {
    const { data: updated } = await api.patch(
      `/appointments/${appointmentId}`,
      payload
    );

    return {
      id: updated.id,
      patientId: updated.patient_id,
      doctorId: updated.doctor_id,
      appointmentDate: updated.appointment_date,
      appointmentTime: updated.appointment_time,
      status: updated.status,
      reason: updated.reason,
      notes: updated.notes,
      createdAt: updated.created_at,
      completedAt: updated.completed_at,
      updatedAt: updated.updated_at,
    };
  } catch (error) {
    const detail = error.response?.data?.detail;

    const message =
      typeof detail === "string"
        ? detail
        : Array.isArray(detail)
          ? detail.map((item) => item.msg).join(", ")
          : "Failed to update appointment.";

    throw new Error(message);
  }
}

export async function changeStatus(appointmentId, newStatus) {
  if (!appointmentId) {
    throw new Error("Appointment ID is required.");
  }

  const endpoints = {
    Cancelled: `/appointments/${appointmentId}/cancel`,
    "No Show": `/appointments/${appointmentId}/no-show`,
  };

  const endpoint = endpoints[newStatus];

  if (!endpoint) {
    throw new Error("Invalid appointment status transition.");
  }

  try {
    const { data } = await api.post(endpoint);

    return {
      id: data.id,
      patientId: data.patient_id,
      doctorId: data.doctor_id,
      appointmentDate: data.appointment_date,
      appointmentTime: data.appointment_time,
      status: data.status,
      reason: data.reason,
      notes: data.notes,
      createdAt: data.created_at,
      completedAt: data.completed_at,
      updatedAt: data.updated_at,
    };
  } catch (error) {
    const detail = error.response?.data?.detail;

    throw new Error(
      typeof detail === "string"
        ? detail
        : "Failed to update appointment status."
    );
  }
}

export async function removeAppointment(id) {
  if (!id) {
    throw new Error("Appointment ID is required.");
  }

  try {
    await api.delete(`/appointments/${id}`);
    return true;
  } catch (error) {
    const detail = error.response?.data?.detail;

    throw new Error(
      typeof detail === "string"
        ? detail
        : "Failed to delete appointment."
    );
  }
}

export async function getAppointmentDetails(appointmentId) {
  if (!appointmentId) {
    throw new Error("Appointment ID is required.");
  }

  try {
    const { data } = await api.get(
      `/appointments/${appointmentId}/details`
    );

    const a = data.appointment;
    const p = data.patient;
    const v = data.visit;
    const b = data.billing;

    if (!a || !p) {
      throw new Error("Invalid appointment details response.");
    }

    return {
      appointment: {
        id: a.id,
        patientId: a.patient_id,
        doctorId: a.doctor_id,
        doctor: a.doctor
          ? {
              id: a.doctor.id,
              fullName: a.doctor.full_name,
              specialization: a.doctor.specialization,
            }
          : null,

        appointmentDate: a.appointment_date,
        appointmentTime: a.appointment_time,

        formattedDate: formatDateString(a.appointment_date),
        formattedTime: formatTimeString(a.appointment_time),

        status: a.status,
        reason: a.reason,
        notes: a.notes,

        createdAt: formatDateTimeForClinic(a.created_at),
        updatedAt: a.updated_at
          ? formatDateTimeForClinic(a.updated_at)
          : null,
        completedAt: a.completed_at
          ? formatDateTime(a.completed_at)
          : null,
      },

      patient: {
        id: p.id,
        firstName: p.first_name,
        lastName: p.last_name,
        fullName: `${p.first_name} ${p.last_name}`,
        phone: p.phone,
        birthDate: p.birth_date,
        age: calculatePatientAge(p.birth_date),
        gender:
          p.gender === "M"
            ? "Male"
            : p.gender === "F"
              ? "Female"
              : p.gender,
      },

      visit: v
        ? {
            id: v.id,
            appointmentId: v.appointment_id,
            diagnosis: v.diagnosis,
            notes: v.notes,
            createdAt: formatDateTimeForClinic(v.created_at),
            updatedAt: v.updated_at
              ? formatDateTimeForClinic(v.updated_at)
              : null,
          }
        : null,

      prescriptions: (data.prescriptions ?? []).map((rx) => ({
        id: rx.id,
        visitId: rx.visit_id,
        medicineName: rx.medicine_name,
        dosage: rx.dosage,
        frequency: rx.frequency,
        duration: rx.duration,
        instructions: rx.instructions,
        quantity: rx.quantity,
        createdAt: rx.created_at,
        updatedAt: rx.updated_at,
      })),

      labOrders: (data.lab_orders ?? []).map((lab) => ({
        id: lab.id,
        visitId: lab.visit_id,
        testName: lab.test_name,
        instructions: lab.instructions,
        createdAt: lab.created_at,
        updatedAt: lab.updated_at,
      })),

      billing: b
        ? {
            id: b.id,
            visitId: b.visit_id,
            amount: Number(b.amount ?? 0),
            status:
              String(b.status).toLowerCase() === "paid"
                ? "Paid"
                : "Unpaid",
            createdAt: b.created_at
              ? formatDateTimeForClinic(b.created_at)
              : null,
            updatedAt: b.updated_at
              ? formatDateTimeForClinic(b.updated_at)
              : null,
            paidAt: b.paid_at
              ? formatDateTimeForClinic(b.paid_at)
              : null,
          }
        : null,
    };
  } catch (error) {
    if (error.response?.status === 404) {
      throw new Error("Appointment not found.");
    }

    if (error.response?.data?.detail) {
      throw new Error(error.response.data.detail);
    }

    throw error;
  }
}

export async function fetchAppointmentsByDate(date) {
  const { data } = await api.get("/appointments/", {
    params: {
      appointment_date: date,
      page: 1,
      limit: 100,
    },
  });

  return data.items ?? [];
}