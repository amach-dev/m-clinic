import { formatDateOnly, parseDateOnly } from "./dateUtils";

/**
 * Returns the current calendar period.
 *
 * The period starts at the first day of the current month
 * and ends at the first day of the next month.
 *
 * Example:
 * {
 *   startDate: "2026-08-01",
 *   endDate: "2026-09-01"
 * }
 *
 * @param {Date} now
 * @returns {{ startDate: string, endDate: string }}
 */
export function getCurrentPeriod(now = new Date()) {
  const year = now.getFullYear();
  const month = now.getMonth();

  return {
    startDate: formatDateOnly(new Date(year, month, 1)),
    endDate: formatDateOnly(new Date(year, month + 1, 1)),
  };
}

/**
 * Returns the period immediately before the given period.
 *
 * Example:
 *
 * Current:
 * 2026-08-01 → 2026-09-01
 *
 * Previous:
 * 2026-07-01 → 2026-08-01
 *
 * @param {{ startDate: string, endDate: string }} period
 * @returns {{ startDate: string, endDate: string }|null}
 */
export function getPreviousPeriod({ startDate, endDate }) {
  const start = parseDateOnly(startDate);
  const end = parseDateOnly(endDate);

  if (!start || !end) {
    return null;
  }

  const duration = end.getTime() - start.getTime();

  return {
    startDate: formatDateOnly(new Date(start.getTime() - duration)),
    endDate: startDate,
  };
}
