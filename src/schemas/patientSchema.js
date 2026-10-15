import { z } from "zod";

export function createPatientSchema(t) {
  return z.object({
    firstName: z
      .string()
      .min(
        2,
        t("validation.firstName.min")
      ),

    lastName: z
      .string()
      .min(
        2,
        t("validation.lastName.required")
      ),

    gender: z
      .string()
      .min(
        1,
        t("validation.gender.required")
      ),

    birthDate: z
      .string()
      .min(
        1,
        t("validation.birthDate.required")
      ),

    phone: z
      .string()
      .optional()
      .default(""),
  });
}