import { getDatabase } from "../database";

export const reportRepo = {
  /**
   * Number of new patients created during a period.
   * Period: [startDate, endDate)
   */
  async countPatientsByPeriod({ startDate, endDate }) {
    const db = await getDatabase();

    const result = await db.select(
      `
      SELECT COUNT(*) AS count
      FROM patients
      WHERE created_at >= ?
        AND created_at < ?
      `,
      [startDate, endDate],
    );

    return result[0]?.count ?? 0;
  },

  /**
   * Number of appointments during a period.
   */
  async countAppointmentsByPeriod({ startDate, endDate }) {
    const db = await getDatabase();

    const result = await db.select(
      `
      SELECT COUNT(*) AS count
      FROM appointments
      WHERE appointment_date >= ?
        AND appointment_date < ?
      `,
      [startDate, endDate],
    );

    return result[0]?.count ?? 0;
  },

  /**
   * Number of visits during a period.
   *
   * Visits are connected to appointments, so the appointment date
   * is used as the reporting date.
   */
  async countVisitsByPeriod({ startDate, endDate }) {
    const db = await getDatabase();

    const result = await db.select(
      `
      SELECT COUNT(*) AS count
      FROM visits v
      JOIN appointments a
        ON a.id = v.appointment_id
      WHERE a.appointment_date >= ?
        AND a.appointment_date < ?
      `,
      [startDate, endDate],
    );

    return result[0]?.count ?? 0;
  },

  /**
   * Number of prescriptions during a period.
   */
  async countPrescriptionsByPeriod({ startDate, endDate }) {
    const db = await getDatabase();

    const result = await db.select(
      `
      SELECT COUNT(*) AS count
      FROM prescriptions p
      JOIN visits v
        ON v.id = p.visit_id
      JOIN appointments a
        ON a.id = v.appointment_id
      WHERE a.appointment_date >= ?
        AND a.appointment_date < ?
      `,
      [startDate, endDate],
    );

    return result[0]?.count ?? 0;
  },

  /**
   * Number of laboratory requests during a period.
   */
  async countLabOrdersByPeriod({ startDate, endDate }) {
    const db = await getDatabase();

    const result = await db.select(
      `
      SELECT COUNT(*) AS count
      FROM lab_orders l
      JOIN visits v
        ON v.id = l.visit_id
      JOIN appointments a
        ON a.id = v.appointment_id
      WHERE a.appointment_date >= ?
        AND a.appointment_date < ?
      `,
      [startDate, endDate],
    );

    return result[0]?.count ?? 0;
  },

  /**
   * Total revenue collected during a period.
   *
   * Revenue is based on the actual payment date, not invoice creation date.
   */
  async getRevenueByPeriod({ startDate, endDate }) {
    const db = await getDatabase();

    const result = await db.select(
      `
      SELECT
        COALESCE(SUM(CAST(amount AS REAL)), 0) AS total
      FROM billing
      WHERE status = 'Paid'
        AND paid_at >= ?
        AND paid_at < ?
      `,
      [startDate, endDate],
    );

    return result[0]?.total ?? 0;
  },

  /**
   * Financial summary for a period.
   *
   * - totalBilled: invoices created during the period
   * - paid: payments received during the period
   * - outstanding: unpaid invoices created during the period
   */
  async getFinancialSummary({ startDate, endDate }) {
    const db = await getDatabase();

    const result = await db.select(
      `
      SELECT
        COALESCE(
          SUM(CAST(amount AS REAL)),
          0
        ) AS total_billed,

        COALESCE(
          SUM(
            CASE
              WHEN status = 'Paid'
               AND paid_at >= ?
               AND paid_at < ?
              THEN CAST(amount AS REAL)
              ELSE 0
            END
          ),
          0
        ) AS paid,

        COALESCE(
          SUM(
            CASE
              WHEN status = 'Unpaid'
              THEN CAST(amount AS REAL)
              ELSE 0
            END
          ),
          0
        ) AS outstanding

      FROM billing
      WHERE created_at >= ?
        AND created_at < ?
      `,
      [startDate, endDate, startDate, endDate],
    );

    const row = result[0];

    return {
      totalBilled: row?.total_billed ?? 0,
      paid: row?.paid ?? 0,
      outstanding: row?.outstanding ?? 0,
    };
  },

  /**
   * Appointment status breakdown for a period.
   */
  async getAppointmentStatusBreakdown({ startDate, endDate }) {
    const db = await getDatabase();

    const rows = await db.select(
      `
      SELECT
        status,
        COUNT(*) AS count
      FROM appointments
      WHERE appointment_date >= ?
        AND appointment_date < ?
      GROUP BY status
      `,
      [startDate, endDate],
    );

    return rows;
  },

  /**
   * Revenue grouped by day.
   *
   * Uses payment date because revenue represents collected money.
   */
  async getRevenueByDay({ startDate, endDate }) {
    const db = await getDatabase();

    const rows = await db.select(
      `
      SELECT
        date(paid_at) AS date,
        COALESCE(SUM(CAST(amount AS REAL)), 0) AS revenue
      FROM billing
      WHERE status = 'Paid'
        AND paid_at >= ?
        AND paid_at < ?
      GROUP BY date(paid_at)
      ORDER BY date(paid_at) ASC
      `,
      [startDate, endDate],
    );

    return rows.map((row) => ({
      date: row.date,
      revenue: row.revenue ?? 0,
    }));
  },
};