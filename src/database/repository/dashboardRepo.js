import { getDatabase } from "../database";

export const dashboardRepo = {
  async getStats() {
    const db = await getDatabase();

    const queries = await Promise.all([
      // Total patients
      db.select(`
        SELECT COUNT(*) as count
        FROM patients
      `),

      // Today's active appointments
      db.select(`
        SELECT COUNT(*) as count
        FROM appointments
        WHERE appointment_date = date('now')
          AND status NOT IN ('Cancelled', 'No Show', 'Completed')
      `),

      // Current month revenue
      db.select(`
        SELECT COALESCE(SUM(amount), 0) as total
        FROM billing
        WHERE status = 'Paid'
          AND paid_at >= date('now', 'start of month')
      `),

      // Previous month revenue
      db.select(`
        SELECT COALESCE(SUM(amount), 0) as total
        FROM billing
        WHERE status = 'Paid'
          AND paid_at >= date('now', 'start of month', '-1 month')
          AND paid_at < date('now', 'start of month')
      `),

      // Current outstanding bills
      db.select(`
        SELECT COALESCE(SUM(amount), 0) as total
        FROM billing
        WHERE status = 'Unpaid'
      `),
    ]);

    const totalPatients = Number(
      queries[0][0]?.count || 0,
    );

    const todayAppointments = Number(
      queries[1][0]?.count || 0,
    );

    const monthlyRevenue = Number(
      queries[2][0]?.total || 0,
    );

    const previousMonthRevenue = Number(
      queries[3][0]?.total || 0,
    );

    const pendingBills = Number(
      queries[4][0]?.total || 0,
    );

    let revenueGrowth = 0;

    if (previousMonthRevenue > 0) {
      revenueGrowth =
        ((monthlyRevenue - previousMonthRevenue) /
          previousMonthRevenue) *
        100;
    } else if (monthlyRevenue > 0) {
      revenueGrowth = 100;
    }

    return {
      totalPatients,
      todayAppointments,
      monthlyRevenue,
      pendingBills,

      revenueGrowth: {
        percentage: Number(
          revenueGrowth.toFixed(1),
        ),

        state:
          revenueGrowth > 0
            ? "up"
            : revenueGrowth < 0
              ? "down"
              : "neutral",
      },
    };
  },

  async getTodayAppointments() {
    const db = await getDatabase();

    return await db.select(`
      SELECT 
        a.id,
        a.patient_id as patientId,
        a.appointment_time as appointmentTime,
        a.status,
        a.reason,
        p.first_name as firstName,
        p.last_name as lastName
      FROM appointments a
      JOIN patients p ON a.patient_id = p.id
      WHERE a.appointment_date = date('now')
        AND a.status NOT IN ('Cancelled', 'No Show', 'Completed')
      ORDER BY a.appointment_time ASC
      LIMIT 5
    `);
  },

  async getRecentVisits() {
    const db = await getDatabase();

    return await db.select(`
      SELECT
        'visit' AS type,
        v.created_at AS date,
        v.diagnosis AS diagnosis,
        p.first_name AS firstName,
        p.last_name AS lastName
      FROM visits v
      JOIN appointments a
        ON v.appointment_id = a.id
      JOIN patients p
        ON a.patient_id = p.id
      ORDER BY v.created_at DESC
      LIMIT 3
    `);
  },

  async getRecentPayments() {
    const db = await getDatabase();

    return await db.select(`
      SELECT
        'payment' AS type,
        b.paid_at AS date,
        b.amount AS amount,
        p.first_name AS firstName,
        p.last_name AS lastName
      FROM billing b
      JOIN appointments a
        ON b.appointment_id = a.id
      JOIN patients p
        ON a.patient_id = p.id
      WHERE b.status = 'Paid'
      ORDER BY b.paid_at DESC
      LIMIT 3
    `);
  },

  async getRecentPatients() {
    const db = await getDatabase();

    return await db.select(`
      SELECT
        'registered' AS type,
        p.created_at AS date,
        p.first_name AS firstName,
        p.last_name AS lastName
      FROM patients p
      ORDER BY p.created_at DESC
      LIMIT 2
    `);
  },

  async getRecentActivity() {
    const [
      visits,
      payments,
      patients,
    ] = await Promise.all([
      this.getRecentVisits(),
      this.getRecentPayments(),
      this.getRecentPatients(),
    ]);

    return [...visits, ...payments, ...patients]
      .sort(
        (a, b) =>
          new Date(b.date) -
          new Date(a.date),
      )
      .slice(0, 8);
  },
};