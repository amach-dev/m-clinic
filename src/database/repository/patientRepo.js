import { getDatabase } from "../database";

function mapRowToPatient(row) {
  if (!row) return null;
  return {
    id: row.id,
    firstName: row.first_name,
    lastName: row.last_name,
    gender: row.gender, 
    birthDate: row.birth_date,
    phone: row.phone,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapListRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    firstName: row.first_name,
    lastName: row.last_name,
    gender: row.gender,
    birthDate: row.birth_date,
    phone: row.phone,
    createdAt: row.created_at,
    balance: Number(row.balance || 0), // Comes from the SQL JOIN aggregate
  };
}

export const patientRepo = {
  async getList(filters = {}) {
    const db = await getDatabase();
    const page = Number(filters.page || 1);
    const search = (filters.search || "").trim();
    const searchQuery = `%${search}%`;
    const offset = (page - 1) * 15;

    const rows = await db.select(
      `SELECT
        p.id,
        p.first_name,
        p.last_name,
        p.gender,
        p.birth_date,
        p.phone,
        p.created_at,
        COALESCE(b.balance, 0) AS balance
      FROM patients p
      LEFT JOIN (
        SELECT
          a.patient_id,
          SUM(b.amount) AS balance
        FROM billing b
        JOIN appointments a ON a.id = b.appointment_id
        WHERE b.status = 'Unpaid'
        GROUP BY a.patient_id
      ) b ON b.patient_id = p.id
      WHERE p.first_name LIKE ?
        OR p.last_name LIKE ?
        OR p.phone LIKE ?
      ORDER BY p.created_at DESC
      LIMIT 15 OFFSET ?`,
      [searchQuery, searchQuery, searchQuery, offset]
    );

    const countRes = await db.select(
      `SELECT COUNT(*) as total
       FROM patients
       WHERE first_name LIKE ? OR last_name LIKE ? OR phone LIKE ?`,
      [searchQuery, searchQuery, searchQuery]
    );

    return {
      patients: rows.map(mapListRow),
      totalCount: countRes[0]?.total || 0,
    };
  },

  async create(patient) {
    const db = await getDatabase();
    
    const result = await db.execute(
      `INSERT INTO patients (first_name, last_name, gender, birth_date, phone)
       VALUES (?, ?, ?, ?, ?)`,
      [
        patient.firstName,
        patient.lastName,
        patient.genderDbValue, // The service will format this to "M" or "F"
        patient.birthDate,
        patient.phone,
      ]
    );

    const inserted = await db.select(`SELECT * FROM patients WHERE id = ?`, [
      result.lastInsertId,
    ]);

    return inserted.length ? mapRowToPatient(inserted[0]) : null;
  },

  async delete(id) {
    const db = await getDatabase();
    const result = await db.execute(`DELETE FROM patients WHERE id = ?`, [id]);
    return result.rowsAffected > 0;
  },

  // --- Profile specific queries ---

  async getById(id) {
    const db = await getDatabase();
    const result = await db.select(`SELECT * FROM patients WHERE id = ?`, [id]);
    return result.length ? mapRowToPatient(result[0]) : null;
  },

  async getProfileStats(patientId) {
    const db = await getDatabase();
    const [totalAppts, totalVisits, lastVisitRes, upcomingRes, balanceRes] = await Promise.all([
      db.select(`SELECT COUNT(*) as count FROM appointments WHERE patient_id = ?`, [patientId]),
      db.select(`SELECT COUNT(*) as count FROM visits v JOIN appointments a ON v.appointment_id = a.id WHERE a.patient_id = ?`, [patientId]),
      db.select(`SELECT MAX(v.created_at) as date FROM visits v JOIN appointments a ON v.appointment_id = a.id WHERE a.patient_id = ?`, [patientId]),
      db.select(`SELECT id, patient_id as patientId, appointment_date as appointmentDate, appointment_time as appointmentTime, status, reason, notes, created_at as createdAt, updated_at as updatedAt FROM appointments WHERE patient_id = ? AND appointment_date >= date('now') AND status = 'Scheduled' ORDER BY appointment_date ASC, appointment_time ASC LIMIT 1`, [patientId]),
      db.select(`SELECT COALESCE(SUM(CAST(amount AS REAL)), 0) as total FROM billing b JOIN appointments a ON b.appointment_id = a.id WHERE a.patient_id = ? AND b.status = 'Unpaid'`, [patientId]),
    ]);

    return {
      totalAppointments: totalAppts[0]?.count || 0,
      totalVisits: totalVisits[0]?.count || 0,
      lastVisitDate: lastVisitRes[0]?.date || null,
      upcomingAppointment: upcomingRes[0] || null,
      outstandingBalance: Number(balanceRes[0]?.total || 0),
    };
  },

  async getProfileVisits(patientId) {
    const db = await getDatabase();
    const rows = await db.select(
      `SELECT v.id, v.diagnosis, v.notes as visitNotes, v.created_at as createdAt,
              a.appointment_date as appointmentDate, a.reason, a.id as appointmentId
       FROM visits v JOIN appointments a ON v.appointment_id = a.id
       WHERE a.patient_id = ? ORDER BY v.created_at DESC`,
      [patientId]
    );
    return rows;
  },

  async getProfileBilling(patientId) {
    const db = await getDatabase();
    const rows = await db.select(
      `SELECT b.id, b.amount, b.status, b.created_at as createdAt,
              a.appointment_date as appointmentDate, a.reason
       FROM billing b JOIN appointments a ON b.appointment_id = a.id
       WHERE a.patient_id = ? ORDER BY b.created_at DESC`,
      [patientId]
    );
    return rows;
  },

  async update(id,patient, db = null) {
    db ??= await getDatabase();

    const result = await db.execute(
      `
          UPDATE patients
          SET
            first_name=?,
            last_name=?,
            gender=?,
            birth_date=?,
            phone=?,
            updated_at=CURRENT_TIMESTAMP
          WHERE id=?
          
        `,
      [
        patient.firstName,
        patient.lastName,
        patient.genderDbValue,
        patient.birthDate,
        patient.phone,
        id,
      ],
    );
    if (result.rowsAffected === 0) return null;

    const updated = await db.select(`SELECT * FROM patients WHERE id = ?`, [
      id,
    ]);

    return updated.length ? mapRowToPatient(updated[0]) : null;
  }
};