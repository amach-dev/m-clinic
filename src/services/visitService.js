import api from "../api/api";
import {
  beginLocalEntityAction,
  completeLocalEntityAction,
  failLocalEntityAction,
} from "./realtimeToastService";
import { REALTIME_EVENTS } from "../constants/realtimeEvents";

export async function processNewVisit(payload) {
  const {
    appointmentId,
    diagnosis,
    notes,
    prescriptions = [],
    labOrders = [],
    amount,
  } = payload;

  // Visit validation
  if (!appointmentId) {
    throw new Error("Appointment ID is missing.");
  }

  if (!diagnosis || diagnosis.trim().length < 2) {
    throw new Error("A valid diagnosis is required.");
  }

  // Prescription validation
  for (const med of prescriptions) {
    if (!med.medicineName?.trim()) {
      throw new Error("All medications must have a name.");
    }

    if (!med.dosage?.trim()) {
      throw new Error(`Dosage is missing for ${med.medicineName}.`);
    }

    if (!med.frequency?.trim()) {
      throw new Error(`Frequency is missing for ${med.medicineName}.`);
    }
  }

  // Laboratory validation
  for (const lab of labOrders) {
    if (!lab.testName?.trim()) {
      throw new Error("All laboratory tests must have a name.");
    }
  }

  // Billing validation
  if (amount === undefined || amount === null || amount === "") {
    throw new Error("Consultation fee is required.");
  }

  if (!Number.isFinite(Number(amount)) || Number(amount) < 0) {
    throw new Error("Consultation fee must be 0 or greater.");
  }

  // Prepare FastAPI payload
  const requestData = {
    diagnosis: diagnosis.trim(),
    notes: notes?.trim() || "",

    prescriptions: prescriptions.map((med) => ({
      medicine_name: med.medicineName.trim(),
      dosage: med.dosage.trim(),
      frequency: med.frequency.trim(),
      duration: med.duration?.trim() || "",
      instructions: med.instructions?.trim() || "",
      quantity:
        med.quantity === null ||
        med.quantity === undefined ||
        med.quantity === ""
          ? null
          : Number(med.quantity),
    })),

    lab_orders: labOrders.map((lab) => ({
      test_name: lab.testName.trim(),
      instructions: lab.instructions?.trim() || "",
    })),

    billing: {
      amount: Number(amount),
    },
  };
  const creationOperation = beginLocalEntityAction(
    REALTIME_EVENTS.VISITS_CREATED,
  );

  try {
    const { data } = await api.post(
      `/appointments/${appointmentId}/complete`,
      requestData
    );

    completeLocalEntityAction(
      REALTIME_EVENTS.VISITS_CREATED,
      creationOperation,
      data.visit?.id,
    );

    return data;
  } catch (error) {
    failLocalEntityAction(
      REALTIME_EVENTS.VISITS_CREATED,
      creationOperation,
    );
    const detail = error.response?.data?.detail;

    let message = "Failed to complete appointment.";

    if (typeof detail === "string") {
      message = detail;
    } else if (Array.isArray(detail)) {
      message = detail.map((item) => item.msg).join(", ");
    }

    throw new Error(message, { cause: error });
  }
}