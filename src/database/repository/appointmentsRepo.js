import { getDatabase } from "../database";

function mapRowToAppointments(row) {
  if (!row) return null;

  return {
    id: row.id,
    patientId: row.patient_id,
    appointmentDate: row.appointment_date,
    appointmentTime: row.appointment_time,
    status: row.status,
    reason: row.reason,
    notes: row.notes,
    createdAt: row.created_at,
    completedAt: row.completed_at,
    updatedAt: row.updated_at,
  };
}

function mapRowToAppointmentWithPatient(row) {
  if (!row) return null;

  return {
    ...mapRowToAppointments(row),
    firstName: row.first_name,
    lastName: row.last_name,
  };
}

export const appointmentRepo = {
  async getAll(db = null) {
    db ??= await getDatabase();

    const rows = await db.select(`
        SELECT *
        FROM appointments
        ORDER BY id
        `);

    return rows.map(mapRowToAppointments);
  },

  async getById(id, db = null) {
    db ??= await getDatabase();

    const result = await db.select(
      `
            SELECT *
            FROM appointments
            WHERE id = ?
            `,
      [id],
    );

    return result.length ? mapRowToAppointments(result[0]) : null;
  },

  async getByIdWithPatient(id, db = null) {
    db ??= await getDatabase();

    const result = await db.select(
      `
        SELECT
          a.id,
          a.patient_id,
          a.appointment_date,
          a.appointment_time,
          a.status,
          a.reason,
          a.notes,
          a.created_at,
          a.completed_at,
          a.updated_at,
          p.first_name,
          p.last_name,
          p.gender,
          p.birth_date,
          p.phone
        FROM appointments a
        JOIN patients p ON a.patient_id = p.id
        WHERE a.id = ?
      `,
      [id],
    );

    if (!result.length) return null;

    return {
      ...mapRowToAppointments(result[0]),
      patient: {
        id: result[0].patient_id,
        firstName: result[0].first_name,
        lastName: result[0].last_name,
        gender: result[0].gender,
        birthDate: result[0].birth_date,
        phone: result[0].phone,
      },
    };
  },

  async create(appointment, db = null) {
    db ??= await getDatabase();

    const result = await db.execute(
      `
          INSERT INTO appointments  (
            patient_id,
            appointment_date,
            appointment_time,
            status,
            reason,
            notes
          )
          VALUES (?, ?, ?, ?, ?, ?)
        `,
      [
        appointment.patientId,
        appointment.appointmentDate,
        appointment.appointmentTime,
        appointment.status,
        appointment.reason,
        appointment.notes,
      ],
    );

    const inserted = await db.select(
      `SELECT * FROM appointments WHERE id = ?`,
      [result.lastInsertId],
    );

    return inserted.length ? mapRowToAppointments(inserted[0]) : null;
  },

  async update(editingId, appointment, db = null) {
    db ??= await getDatabase();

    const result = await db.execute(
      `
        UPDATE appointments
        SET
          appointment_date = ?,
          appointment_time = ?,
          reason = ?,
          notes = ?,
          updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `,
      [
        appointment.appointmentDate,
        appointment.appointmentTime,
        appointment.reason,
        appointment.notes,
        editingId,
      ],
    );

    if (result.rowsAffected === 0) {
      return null;
    }

    const updated = await db.select(
      `SELECT * FROM appointments WHERE id = ?`,
      [editingId],
    );

    return updated.length ? mapRowToAppointments(updated[0]) : null;
  },

  async delete(id, db = null) {
    db ??= await getDatabase();

    const result = await db.execute(
      `
          DELETE FROM appointments
          WHERE id = ?`,
      [id],
    );
    return result.rowsAffected > 0;
  },

  async getByDate(date, db = null) {
    db ??= await getDatabase();

    const rows = await db.select(
      `SELECT
        a.id,
        a.patient_id,
        a.appointment_date,
        a.appointment_time,
        a.status,
        a.reason,
        a.notes,
        a.created_at,
        a.completed_at,
        a.updated_at,
        p.first_name,
        p.last_name
      FROM appointments a
      JOIN patients p ON a.patient_id = p.id
      WHERE a.appointment_date = ?
      ORDER BY a.appointment_time ASC`,
      [date],
    );

    return rows.map(mapRowToAppointmentWithPatient);
  },

  async getByPatientId(patientId, db = null) {
    db ??= await getDatabase();

    const result = await db.select(
      `SELECT * FROM appointments WHERE patient_id =?`,
      [patientId],
    );

    return result.map(mapRowToAppointments);
  },

  async updateStatus(id, status, db = null) {
    db ??= await getDatabase();

    const result = await db.execute(
      `UPDATE appointments
       SET status = ?, updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [status, id],
    );

    if (result.rowsAffected === 0) {
      return null;
    }

    const updated = await db.select(`SELECT * FROM appointments WHERE id = ?`, [
      id,
    ]);

    return updated.length ? mapRowToAppointments(updated[0]) : null;
  },

  async checkConflict(date, time, excludeId = null, db = null) {
    db ??= await getDatabase();

    const params = [date, time];

    if (excludeId) {
      params.push(excludeId);
    }

    const query = excludeId
      ? `SELECT id FROM appointments WHERE appointment_date = ? AND appointment_time = ? AND id != ?`
      : `SELECT id FROM appointments WHERE appointment_date = ? AND appointment_time = ?`;

    const rows = await db.select(query, params);

    return rows.length > 0;
  },
};
