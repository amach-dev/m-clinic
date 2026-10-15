import { getDatabase } from "../database";

const ITEMS_PER_PAGE = 20;

function mapBillingRow(row) {
  if (!row) return null;

  return {
    id: row.id,
    amount: Number(row.amount ?? 0),
    appointmentId: row.appointment_id,
    status: row.status,
    createdAt: row.created_at,
    paidAt: row.paid_at,
  };
}

/**
 * Builds the common WHERE clause used by billing queries.
 *
 * Supported filters:
 * - status: Paid | Unpaid | all
 * - search: patient first/last name
 * - dateFrom: YYYY-MM-DD
 * - dateTo: YYYY-MM-DD
 */
function buildBillingFilters({
  status = "all",
  search = "",
  dateFrom = "",
  dateTo = "",
} = {}) {
  const conditions = [];
  const params = [];

  if (status && status !== "all") {
    conditions.push("b.status = ?");
    params.push(status);
  }

  if (search?.trim()) {
    conditions.push(`
      (
        LOWER(p.first_name) LIKE LOWER(?)
        OR LOWER(p.last_name) LIKE LOWER(?)
        OR LOWER(
          TRIM(p.first_name || ' ' || p.last_name)
        ) LIKE LOWER(?)
      )
    `);

    const value = `%${search.trim()}%`;

    params.push(value, value, value);
  }

  if (dateFrom) {
    conditions.push("date(b.created_at) >= date(?)");
    params.push(dateFrom);
  }

  if (dateTo) {
    conditions.push("date(b.created_at) <= date(?)");
    params.push(dateTo);
  }

  return {
    whereClause: conditions.length
      ? `WHERE ${conditions.join(" AND ")}`
      : "",
    params,
  };
}

/**
 * Fetches billing records with patient and appointment information.
 *
 * Existing API preserved:
 * getBills(statusFilter, page)
 *
 * Extended API:
 * getBills(statusFilter, page, filters)
 *
 * filters:
 * {
 *   search,
 *   dateFrom,
 *   dateTo
 * }
 */
export async function getBills(
  statusFilter = "all",
  page = 1,
  filters = {},
) {
  const db = await getDatabase();

  const safePage = Math.max(1, Number(page) || 1);
  const offset = (safePage - 1) * ITEMS_PER_PAGE;

  const { whereClause, params } = buildBillingFilters({
    status: statusFilter,
    ...filters,
  });

  const data = await db.select(
    `
      SELECT
        b.id AS billId,
        b.amount,
        b.status AS billStatus,
        b.created_at AS billDate,
        b.paid_at AS paidAt,

        a.id AS appointmentId,
        a.reason,
        a.appointment_date AS appointmentDate,

        p.id AS patientId,
        p.first_name AS firstName,
        p.last_name AS lastName

      FROM billing b

      JOIN appointments a
        ON b.appointment_id = a.id

      JOIN patients p
        ON a.patient_id = p.id

      ${whereClause}

      ORDER BY b.created_at DESC, b.id DESC

      LIMIT ? OFFSET ?
    `,
    [...params, ITEMS_PER_PAGE, offset],
  );

  const countRes = await db.select(
    `
      SELECT COUNT(*) AS total

      FROM billing b

      JOIN appointments a
        ON b.appointment_id = a.id

      JOIN patients p
        ON a.patient_id = p.id

      ${whereClause}
    `,
    params,
  );

  return {
    data,
    total: Number(countRes[0]?.total ?? 0),
  };
}

/**
 * Creates a new billing record linked to an appointment.
 *
 * Existing API preserved.
 */
export async function createBill(appointmentId, amount) {
  const db = await getDatabase();

  const result = await db.execute(
    `
      INSERT INTO billing (
        appointment_id,
        amount,
        status
      )
      VALUES (?, ?, 'Unpaid')
    `,
    [appointmentId, amount],
  );

  return result.lastInsertId;
}

/**
 * Marks a specific bill as Paid.
 *
 * Existing API preserved.
 */
export async function markBillAsPaid(billId) {
  const db = await getDatabase();

  await db.execute(
    `
      UPDATE billing

      SET
        status = 'Paid',
        paid_at = datetime('now')

      WHERE id = ?
    `,
    [billId],
  );
}

export async function updateBillAmount(billId, amount) {
  const db = await getDatabase();

  const result = await db.execute(
    `
      UPDATE billing
      SET amount = ?
      WHERE id = ?
    `,
    [amount, billId],
  );

  if (!result.rowsAffected) {
    throw new Error("Billing record not found");
  }

  return true;
}

/**
 * Gets the total outstanding amount.
 *
 * Existing API preserved.
 */
export async function getTotalUnpaid() {
  const db = await getDatabase();

  const res = await db.select(
    `
      SELECT
        COALESCE(
          SUM(CAST(amount AS REAL)),
          0
        ) AS total

      FROM billing

      WHERE status = 'Unpaid'
    `,
  );

  return Number(res[0]?.total ?? 0);
}

/**
 * Gets the number of patients with unpaid bills.
 *
 * Existing API preserved.
 */
export async function getUnpaidLength() {
  const db = await getDatabase();

  const res = await db.select(
    `
      SELECT COUNT(*) AS count

      FROM (
        SELECT p.id

        FROM patients p

        JOIN appointments a
          ON p.id = a.patient_id

        JOIN billing b
          ON a.id = b.appointment_id

        WHERE b.status = 'Unpaid'

        GROUP BY p.id
      )
    `,
  );

  return Number(res[0]?.count ?? 0);
}

/**
 * Gets billing information for a specific appointment.
 *
 * Existing API preserved.
 */
export async function getByAppointmentId(appointmentId) {
  const db = await getDatabase();

  const res = await db.select(
    `
      SELECT *

      FROM billing

      WHERE appointment_id = ?
    `,
    [appointmentId],
  );

  return mapBillingRow(res[0]);
}

/**
 * Gets billing records for an appointment profile.
 *
 * Existing API preserved.
 */
export async function getProfileBilling(appointmentId) {
  const db = await getDatabase();

  const rows = await db.select(
    `
      SELECT
        b.id,
        b.amount,
        b.status,
        b.created_at AS createdAt,

        a.appointment_date AS appointmentDate,
        a.reason

      FROM billing b

      JOIN appointments a
        ON b.appointment_id = a.id

      WHERE a.id = ?

      ORDER BY b.created_at DESC
    `,
    [appointmentId],
  );

  return rows.map((row) => ({
    ...row,
    amount: Number(row.amount ?? 0),
  }));
}

/**
 * Gets financial summary for a date range.
 *
 * This is intentionally separate from getBills().
 * Billing page uses it for operational KPIs.
 *
 * filters:
 * {
 *   dateFrom,
 *   dateTo
 * }
 */
export async function getBillingSummary({
  dateFrom = "",
  dateTo = "",
} = {}) {
  const db = await getDatabase();

  const conditions = [];
  const params = [];

  if (dateFrom) {
    conditions.push("date(b.created_at) >= date(?)");
    params.push(dateFrom);
  }

  if (dateTo) {
    conditions.push("date(b.created_at) <= date(?)");
    params.push(dateTo);
  }

  const whereClause = conditions.length
    ? `WHERE ${conditions.join(" AND ")}`
    : "";

  const rows = await db.select(
    `
      SELECT
        COUNT(*) AS totalCount,

        COALESCE(
          SUM(CAST(b.amount AS REAL)),
          0
        ) AS totalAmount,

        SUM(
          CASE
            WHEN b.status = 'Paid'
            THEN 1
            ELSE 0
          END
        ) AS paidCount,

        COALESCE(
          SUM(
            CASE
              WHEN b.status = 'Paid'
              THEN CAST(b.amount AS REAL)
              ELSE 0
            END
          ),
          0
        ) AS paidAmount,

        SUM(
          CASE
            WHEN b.status = 'Unpaid'
            THEN 1
            ELSE 0
          END
        ) AS unpaidCount,

        COALESCE(
          SUM(
            CASE
              WHEN b.status = 'Unpaid'
              THEN CAST(b.amount AS REAL)
              ELSE 0
            END
          ),
          0
        ) AS unpaidAmount

      FROM billing b

      ${whereClause}
    `,
    params,
  );

  const row = rows[0] ?? {};

  return {
    totalCount: Number(row.totalCount ?? 0),
    totalAmount: Number(row.totalAmount ?? 0),

    paidCount: Number(row.paidCount ?? 0),
    paidAmount: Number(row.paidAmount ?? 0),

    unpaidCount: Number(row.unpaidCount ?? 0),
    unpaidAmount: Number(row.unpaidAmount ?? 0),
  };
}

/**
 * Gets billing details with patient and appointment information.
 *
 * Useful for a future Billing details modal.
 */
export async function getBillDetails(billId) {
  const db = await getDatabase();

  const rows = await db.select(
    `
      SELECT
        b.id,
        b.amount,
        b.status,
        b.created_at AS createdAt,
        b.paid_at AS paidAt,

        a.id AS appointmentId,
        a.appointment_date AS appointmentDate,
        a.reason,

        p.id AS patientId,
        p.first_name AS firstName,
        p.last_name AS lastName

      FROM billing b

      JOIN appointments a
        ON b.appointment_id = a.id

      JOIN patients p
        ON a.patient_id = p.id

      WHERE b.id = ?
    `,
    [billId],
  );

  const row = rows[0];

  if (!row) {
    return null;
  }

  return {
    id: row.id,
    amount: Number(row.amount ?? 0),
    status: row.status,
    createdAt: row.createdAt,
    paidAt: row.paidAt,

    appointment: {
      id: row.appointmentId,
      date: row.appointmentDate,
      reason: row.reason,
    },

    patient: {
      id: row.patientId,
      name: `${row.firstName ?? ""} ${row.lastName ?? ""}`.trim(),
    },
  };
}