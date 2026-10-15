import { visitRepo } from "../database/repository/visitRepo";

export async function processNewVisit(payload) {
  const {
    appointmentId,
    diagnosis,
    prescriptions = [],
    labOrders = [],
    amount,
  } = payload;

  // --------------------------------------------
  // Visit validation
  // --------------------------------------------

  if (!appointmentId) {
    throw new Error("Appointment ID is missing.");
  }

  if (!diagnosis || diagnosis.trim().length < 2) {
    throw new Error("A valid diagnosis is required.");
  }

  // --------------------------------------------
  // Prescription validation
  // --------------------------------------------

  for (const med of prescriptions) {
    if (!med.medicineName || med.medicineName.trim() === "") {
      throw new Error("All medications must have a name.");
    }

    if (!med.dosage || med.dosage.trim() === "") {
      throw new Error(
        `Dosage is missing for ${med.medicineName}.`
      );
    }

    if (!med.frequency || med.frequency.trim() === "") {
      throw new Error(
        `Frequency is missing for ${med.medicineName}.`
      );
    }
  }

  // --------------------------------------------
  // Laboratory order validation
  // --------------------------------------------

  for (const lab of labOrders) {
    if (!lab.testName || lab.testName.trim() === "") {
      throw new Error("All laboratory tests must have a name.");
    }
  }

  // --------------------------------------------
  // Billing validation
  // --------------------------------------------

  if (amount === undefined || amount === null || amount === "") {
    throw new Error("Consultation fee is required.");
  }

  if (isNaN(amount) || Number(amount) < 0) {
    throw new Error(
      "Consultation fee must be 0 or greater."
    );
  }

  // --------------------------------------------
  // Atomic transaction
  // --------------------------------------------

  return await visitRepo.createVisitTransaction(payload);
}