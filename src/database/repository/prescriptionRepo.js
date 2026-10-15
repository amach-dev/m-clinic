import { getDatabase } from "../database";

function mapRowToPrescription(row) {
  if (!row) return null;

  return {
    id: row.id,
    visitId: row.visit_id,
    medicineName: row.medicine_name,
    dosage: row.dosage,
    frequency: row.frequency,
    duration: row.duration,
    quantity: row.quantity,
    instructions: row.instructions,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export const prescriptionRepo = {
  async getAll(db = null) {
    db ??= await getDatabase();

    const rows = await db.select(`
      SELECT *
      FROM prescriptions
      ORDER BY id
    `);

    return rows.map(mapRowToPrescription);
  },

  async getById(id, db = null) {
    db ??= await getDatabase();

    const result = await db.select(
      `
        SELECT *
        FROM prescriptions
        WHERE id = ?
      `,
      [id],
    );

    return result.length ? mapRowToPrescription(result[0]) : null;
  },

  async create(prescription, db = null) {
    db ??= await getDatabase();

    const result = await db.execute(
      `
        INSERT INTO prescriptions (
          visit_id,
          medicine_name,
          dosage,
          frequency,
          duration,
          quantity,
          instructions
        )
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `,
      [
        prescription.visitId,
        prescription.medicineName,
        prescription.dosage,
        prescription.frequency,
        prescription.duration,
        String(prescription.quantity ?? ""),
        prescription.instructions,
      ],
    );

    const inserted = await db.select(
      `SELECT * FROM prescriptions WHERE id = ?`,
      [result.lastInsertId],
    );

    return inserted.length ? mapRowToPrescription(inserted[0]) : null;
  },

  async update(editingId, prescription, db = null) {
    db ??= await getDatabase();

    const result = await db.execute(
      `
        UPDATE prescriptions
        SET
          visit_id = ?,
          medicine_name = ?,
          dosage = ?,
          frequency = ?,
          duration = ?,
          quantity = ?,
          instructions = ?,
          updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `,
      [
        prescription.visitId,
        prescription.medicineName,
        prescription.dosage,
        prescription.frequency,
        prescription.duration,
        String(prescription.quantity ?? ""),
        prescription.instructions,
        editingId,
      ],
    );

    if (result.rowsAffected === 0) {
      return null;
    }

    const updated = await db.select(
      `SELECT * FROM prescriptions WHERE id = ?`,
      [editingId],
    );

    return updated.length ? mapRowToPrescription(updated[0]) : null;
  },

  async delete(id, db = null) {
    db ??= await getDatabase();

    const result = await db.execute(
      `
        DELETE FROM prescriptions
        WHERE id = ?
      `,
      [id],
    );

    return result.rowsAffected > 0;
  },

  async getByVisitId(visitId, db = null) {
    db ??= await getDatabase();

    const result = await db.select(
      `
        SELECT *
        FROM prescriptions
        WHERE visit_id = ?
        ORDER BY created_at DESC
      `,
      [visitId],
    );

    return result.map(mapRowToPrescription);
  },
};
