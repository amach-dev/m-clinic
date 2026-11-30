import { z } from "zod";

export function createAppointmentSchema(t) {
  return z.object({
    patientId: z
      .string()
      .optional()
      .default(""),

    appointmentDate: z
      .string()
      .min(
        1,
        t("validation.appointmentDate.required"),
      ),

    appointmentTime: z
      .string()
      .min(
        1,
        t("validation.appointmentTime.required"),
      ),

    reason: z
      .string()
      .optional()
      .default(""),

    notes: z
      .string()
      .optional()
      .default(""),
  });
}