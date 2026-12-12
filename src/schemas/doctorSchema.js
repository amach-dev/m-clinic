import { z } from "zod";

export function createDoctorSchema(t) {
  return z.object({
    fullName: z
      .string()
      .trim()
      .min(2, t("validation.fullName"))
      .max(150, t("validation.fullNameMax")),
    specialization: z
      .string()
      .trim()
      .min(2, t("validation.specialization"))
      .max(100, t("validation.specializationMax")),
    licenseNumber: z
      .string()
      .max(100, t("validation.licenseNumberMax"))
      .optional()
      .default(""),
    phone: z
      .string()
      .max(20, t("validation.phoneMax"))
      .optional()
      .default(""),
  });
}

export function createDoctorTimeOffSchema(t) {
  return z
    .object({
      startAt: z.string().min(1, t("validation.startAt")),
      endAt: z.string().min(1, t("validation.endAt")),
      reason: z
        .string()
        .max(255, t("validation.reasonMax"))
        .optional()
        .default(""),
    })
    .refine(
      ({ startAt, endAt }) =>
        !startAt || !endAt || new Date(startAt) < new Date(endAt),
      {
        path: ["endAt"],
        message: t("validation.endAfterStart"),
      },
    );
}
