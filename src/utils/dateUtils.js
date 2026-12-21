/**
 * ============================================================
 * Date & Time Utilities
 * ============================================================
 *
 * Centralized helpers for formatting dates and times in the UI.
 *
 * Rules:
 * - Date-only values (YYYY-MM-DD) are treated as calendar dates.
 * - Appointment times (HH:MM) are treated as local clinic times.
 * - Naive database timestamps are treated as Africa/Algiers clinic time.
 * - Clinic timezone is explicit and never depends on the
 *   user's device timezone.
 * - Human-readable dates/times follow the current app language.
 * ============================================================
 */

import i18n from "../i18n/i18n";

const DEFAULT_CLINIC_TIME_ZONE = "Africa/Algiers";

const INVALID_DATE = "";
const EMPTY_DATE = "";

/**
 * ------------------------------------------------------------
 * Internal Helpers
 * ------------------------------------------------------------
 */

/**
 * Returns the current application locale.
 *
 * Supported application languages:
 * - en → en-US
 * - fr → fr-FR
 *
 * @returns {string}
 */
function getCurrentLocale() {
  const language = i18n.resolvedLanguage || i18n.language;

  if (language?.startsWith("fr")) {
    return "fr-FR";
  }

  if (language?.startsWith("ar")) {
    return "ar-DZ";
  }

  return "en-US";
}

/**
 * Converts a database timestamp into a JavaScript Date using clinic time for naive values.
 *
 * Database values may look like:
 * - "2026-08-15 08:30:00"
 * - "2026-08-15T08:30:00"
 * - "2026-08-15T08:30:00Z"
 *
 * Values without an explicit timezone are assumed to be Africa/Algiers (UTC+01:00).
 *
 * @param {string|Date} value
 * @returns {Date|null}
 */
function parseClinicTimestamp(value) {
  if (!value) return null;

  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }

  const normalizedValue = String(value).trim();

  if (!normalizedValue) return null;

  const isoValue = normalizedValue.includes("T")
    ? normalizedValue
    : normalizedValue.replace(" ", "T");

  // Explicit timezone: preserve it.
  const hasTimezone =
    /(?:Z|[+-]\d{2}:\d{2})$/i.test(isoValue);

  // Naive timestamps from MySQL represent clinic local time.
  // Africa/Algiers is UTC+01:00.
  const timestampValue = hasTimezone
    ? isoValue
    : `${isoValue}+01:00`;

  const date = new Date(timestampValue);

  return Number.isNaN(date.getTime()) ? null : date;
}

/**
 * Parses a date-only value without timezone conversion.
 *
 * This is important for values such as:
 * "2026-08-15"
 *
 * A birth date or appointment date should not shift to the
 * previous/next day because of timezone conversion.
 *
 * @param {string} dateString
 * @returns {Date|null}
 */
export function parseDateOnly(dateString) {
  if (!dateString) return null;

  const value = String(dateString).trim();

  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return null;
  }

  const [year, month, day] = value.split("-").map(Number);

  const date = new Date(year, month - 1, day);

  // Protect against invalid dates such as 2026-02-31.
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }

  return date;
}

/**
 * ------------------------------------------------------------
 * Date Formatters
 * ------------------------------------------------------------
 */

/**
 * Formats a date-only value into a locale-aware readable date.
 *
 * English:
 * "2026-08-15"
 * → "Saturday, August 15, 2026"
 *
 * French:
 * "2026-08-15"
 * → "samedi 15 août 2026"
 *
 * @param {string} dateString
 * @returns {string}
 */
export function formatDateString(dateString) {
  if (!dateString) return EMPTY_DATE;

  const date = parseDateOnly(dateString);

  if (!date) return INVALID_DATE;

  return new Intl.DateTimeFormat(getCurrentLocale(), {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date);
}

/**
 * Formats a date-only value as DD/MM/YYYY.
 *
 * Example:
 * "2026-08-15"
 * → "15/8/2026"
 *
 * @param {string} dateString
 * @returns {string}
 */
export function formatDate(dateString) {
  if (!dateString) return EMPTY_DATE;

  const date = parseDateOnly(dateString);

  if (!date) return INVALID_DATE;

  return `${date.getDate()}/${date.getMonth() + 1}/${date.getFullYear()}`;
}

/**
 * ------------------------------------------------------------
 * Time Formatters
 * ------------------------------------------------------------
 */

/**
 * Converts 24-hour time into a locale-aware display format.
 *
 * English:
 * "08:30" → "8:30 AM"
 * "14:45" → "2:45 PM"
 *
 * French:
 * "08:30" → "08:30"
 * "14:45" → "14:45"
 *
 * @param {string} timeString
 * @returns {string}
 */
export function formatTimeString(timeString) {
  if (!timeString) return EMPTY_DATE;

  const match = String(timeString)
    .trim()
    .match(
      /^([01]?\d|2[0-3]):([0-5]\d)(?::([0-5]\d)(?:\.\d+)?)?(?:Z)?$/i
    );

  if (!match) return INVALID_DATE;

  const hours = Number(match[1]);
  const minutes = Number(match[2]);

  const locale = getCurrentLocale();

  // Appointment times are local clinic times.
  // Never convert them using the device timezone.
  const date = new Date(
    Date.UTC(1970, 0, 1, hours, minutes)
  );

  try {
    return new Intl.DateTimeFormat(locale, {
      hour: "numeric",
      minute: "2-digit",
      hour12: locale === "en-US",
      timeZone: "UTC",
    }).format(date);
  } catch {
    return INVALID_DATE;
  }
}

/**
 * ------------------------------------------------------------
 * DateTime Formatters
 * ------------------------------------------------------------
 */

/**
 * Formats a database timestamp as a locale-aware date/time
 * using the clinic timezone.
 *
 * English:
 * "2026-08-15 07:30:00"
 * → "Aug 15, 2026 · 8:30 AM"
 *
 * French:
 * "2026-08-15 07:30:00"
 * → "15 août 2026 · 08:30"
 *
 * @param {string|Date} value
 * @param {string} timeZone
 * @returns {string}
 */
export function formatDateTimeForClinic(
  value,
  timeZone = DEFAULT_CLINIC_TIME_ZONE,
) {
  const date = parseClinicTimestamp(value);

  if (!date) return INVALID_DATE;

  const locale = getCurrentLocale();

  try {
    const datePart = new Intl.DateTimeFormat(locale, {
      timeZone,
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(date);

    const timePart = new Intl.DateTimeFormat(locale, {
      timeZone,
      hour: "numeric",
      minute: "2-digit",
      hour12: locale === "en-US",
    }).format(date);

    return `${datePart} · ${timePart}`;
  } catch {
    return INVALID_DATE;
  }
}

/**
 * Formats a timestamp as DD/MM/YYYY.
 *
 * This function preserves the user's existing behavior but
 * uses the centralized clinic-time parser.
 *
 * @param {string|Date} value
 * @returns {string}
 */
export function formatDateTime(value) {
  const date = parseClinicTimestamp(value);

  if (!date) return INVALID_DATE;

  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: DEFAULT_CLINIC_TIME_ZONE,
    day: "numeric",
    month: "numeric",
    year: "numeric",
  }).formatToParts(date);

  const values = Object.fromEntries(
    parts.map(({ type, value }) => [type, value]),
  );

  return `${values.day}/${values.month}/${values.year}`;
}

/**
 * ------------------------------------------------------------
 * Relative Time
 * ------------------------------------------------------------
 */

/**
 * Converts a timestamp into a relative time string.
 *
 * Examples:
 * - "Just now"
 * - "5m ago"
 * - "2h ago"
 * - "3d ago"
 *
 * This function is kept for backward compatibility.
 *
 * @param {string|Date} value
 * @returns {string}
 */
export function formatTimeAgo(value) {
  const date = parseClinicTimestamp(value);

  if (!date) return EMPTY_DATE;

  const diffMs = Date.now() - date.getTime();

  // Future timestamps should not produce negative values.
  if (diffMs < 0) return "Just now";

  const minutes = Math.floor(diffMs / 60_000);

  if (minutes < 1) {
    return "Just now";
  }

  if (minutes < 60) {
    return `${minutes}m ago`;
  }

  const hours = Math.floor(minutes / 60);

  if (hours < 24) {
    return `${hours}h ago`;
  }

  const days = Math.floor(hours / 24);

  return `${days}d ago`;
}

/**
 * ------------------------------------------------------------
 * Relative Time Parts
 * ------------------------------------------------------------
 */

/**
 * Returns locale-neutral relative time information.
 *
 * Example:
 * {
 *   value: 13,
 *   unit: "day",
 *   justNow: false
 * }
 *
 * For very recent timestamps:
 * {
 *   value: 0,
 *   unit: "second",
 *   justNow: true
 * }
 *
 * @param {string|Date} value
 * @returns {{ value: number, unit: string, justNow: boolean }|null}
 */
export function getRelativeTimeParts(value) {
  const date = parseClinicTimestamp(value);

  if (!date) return null;

  const diffMs = Date.now() - date.getTime();

  // Future timestamps are treated as "just now".
  if (diffMs < 0) {
    return {
      value: 0,
      unit: "second",
      justNow: true,
    };
  }

  const minutes = Math.floor(diffMs / 60_000);

  if (minutes < 1) {
    return {
      value: 0,
      unit: "second",
      justNow: true,
    };
  }

  if (minutes < 60) {
    return {
      value: minutes,
      unit: "minute",
      justNow: false,
    };
  }

  const hours = Math.floor(minutes / 60);

  if (hours < 24) {
    return {
      value: hours,
      unit: "hour",
      justNow: false,
    };
  }

  const days = Math.floor(hours / 24);

  return {
    value: days,
    unit: "day",
    justNow: false,
  };
}

/**
 * ------------------------------------------------------------
 * Date-only Serialization
 * ------------------------------------------------------------
 */

/**
 * Formats a JavaScript Date as a date-only string.
 *
 * Output:
 * YYYY-MM-DD
 *
 * Example:
 * Date → "2026-08-15"
 *
 * Important:
 * This does NOT perform timezone conversion.
 * It uses the local calendar date represented by the Date object.
 */
export function formatDateOnly(date) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
    return "";
  }

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getClinicDateTimeParts(date) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
    return null;
  }

  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: DEFAULT_CLINIC_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);

  return Object.fromEntries(parts.map((part) => [part.type, part.value]));
}

export function getClinicDateOnly(date = new Date()) {
  const parts = getClinicDateTimeParts(date);
  if (!parts) return "";
  return `${parts.year}-${parts.month}-${parts.day}`;
}

export function getClinicTimeOnly(date = new Date()) {
  const parts = getClinicDateTimeParts(date);
  if (!parts) return "";
  return `${parts.hour}:${parts.minute}`;
}

/**
 * ------------------------------------------------------------
 * Exports
 * ------------------------------------------------------------
 */

export { DEFAULT_CLINIC_TIME_ZONE };