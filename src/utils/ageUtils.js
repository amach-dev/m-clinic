import { getClinicDateOnly, parseDateOnly } from "./dateUtils";

/**
 * Calculate a person's age using the clinic's calendar date.
 * Birth dates are calendar dates and must not shift with the device timezone.
 */
export function calculateAge(birthDate) {
  if (!birthDate) return null;

  const birth = parseDateOnly(String(birthDate).trim());
  const today = parseDateOnly(getClinicDateOnly());

  if (!birth || !today || birth > today) return null;

  const birthYear = birth.getFullYear();
  const birthMonth = birth.getMonth();
  const birthDay = birth.getDate();
  const todayYear = today.getFullYear();
  const todayMonth = today.getMonth();
  const todayDay = today.getDate();

  const days = Math.floor(
    (
      Date.UTC(todayYear, todayMonth, todayDay) -
      Date.UTC(birthYear, birthMonth, birthDay)
    ) / 86400000,
  );

  if (days < 30) return { value: days, unit: "day" };

  let months = (todayYear - birthYear) * 12 + todayMonth - birthMonth;
  if (todayDay < birthDay) months--;

  if (months < 12) return { value: months, unit: "month" };

  let years = todayYear - birthYear;
  if (todayMonth < birthMonth || (todayMonth === birthMonth && todayDay < birthDay)) {
    years--;
  }

  return { value: years, unit: "year" };
}
