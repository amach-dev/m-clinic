import { getDatabase } from "../database";

function mapRowToVisit(row) {
  if (!row) return null;

  return {
    id: row.id,
    appointmentId: row.appointment_id,
    diagnosis: row.diagnosis,
    notes: row.notes,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export const visitRepo = {
  async getAll(db = null) {
    db ??= await getDatabase();

    const rows = await db.select(`
      SELECT *
      FROM visits
      ORDER BY id
    `);

    return rows.map(mapRowToVisit);
  },

  async getById(id, db = null) {
    db ??= await getDatabase();

    const result = await db.select(
      `
        SELECT *
        FROM visits
        WHERE id = ?
      `,
      [id],
    );

    return result.length ? mapRowToVisit(result[0]) : null;
  },

  async create(visit, db = null) {
    db ??= await getDatabase();

    const result = await db.execute(
      `
        INSERT INTO visits (
          appointment_id,
          diagnosis,
          notes
        )
        VALUES (?, ?, ?)
      `,
      [visit.appointmentId, visit.diagnosis, visit.notes],
    );

    const inserted = await db.select(`SELECT * FROM visits WHERE id = ?`, [
      result.lastInsertId,
    ]);

    return inserted.length ? mapRowToVisit(inserted[0]) : null;
  },

  async update(editingId, visit, db = null) {
    db ??= await getDatabase();

    const result = await db.execute(
      `
        UPDATE visits
        SET
          diagnosis = ?,
          notes = ?,
          updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `,
      [visit.diagnosis, visit.notes, editingId],
    );

    if (result.rowsAffected === 0) return null;

    const updated = await db.select(`SELECT * FROM visits WHERE id = ?`, [
      editingId,
    ]);

    return updated.length ? mapRowToVisit(updated[0]) : null;
  },

  async delete(id, db = null) {
    db ??= await getDatabase();

    const result = await db.execute(
      `
        DELETE FROM visits
        WHERE id = ?
      `,
      [id],
    );

    return result.rowsAffected > 0;
  },

  async getByAppointmentId(appointmentId, db = null) {
    db ??= await getDatabase();

    const result = await db.select(
      `
        SELECT *
        FROM visits
        WHERE appointment_id = ?
      `,
      [appointmentId],
    );

    return result.length ? mapRowToVisit(result[0]) : null;
  },

  async getByPatientId(patientId, db = null) {
    db ??= await getDatabase();

    const result = await db.select(
      `
        SELECT v.*
        FROM visits v
        JOIN appointments a
          ON v.appointment_id = a.id
        WHERE a.patient_id = ?
      `,
      [patientId],
    );

    return result.map(mapRowToVisit);
  },

  async createVisitTransaction(data, db = null) {
    const {
      appointmentId,
      diagnosis,
      notes,
      prescriptions = [],
      labOrders = [],
      amount = 0,
    } = data;

    db ??= await getDatabase();

    try {
      /*
       * 1. Create Visit
       */
      console.log("Insert Visit");

      const visitResult = await db.execute(
        `
          INSERT INTO visits (
            appointment_id,
            diagnosis,
            notes
          )
          VALUES (?, ?, ?)
        `,
        [appointmentId, diagnosis, notes || ""],
      );

      const visitId = visitResult.lastInsertId;

      console.log("Visit inserted:", visitId);

      /*
       * 2. Create Prescriptions
       */
      if (prescriptions.length > 0) {
        console.log("Insert Prescriptions");

        for (const med of prescriptions) {
          await db.execute(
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
              visitId,
              med.medicineName,
              med.dosage,
              med.frequency,
              med.duration || "",
              String(med.quantity ?? ""),
              med.instructions || "",
            ],
          );
        }
      }

      /*
       * 3. Create Laboratory Orders
       */
      if (labOrders.length > 0) {
        console.log("Insert Lab Orders");

        for (const lab of labOrders) {
          await db.execute(
            `
              INSERT INTO lab_orders (
                visit_id,
                test_name,
                instructions,
                external
              )
              VALUES (?, ?, ?, ?)
            `,
            [
              visitId,
              lab.testName,
              lab.instructions || "",
              lab.external === false ? 0 : 1,
            ],
          );
        }
      }

      /*
       * 4. Complete Appointment
       */
      console.log("Update Appointment");

      await db.execute(
        `
          UPDATE appointments
          SET
            status = 'Completed',
            completed_at = CURRENT_TIMESTAMP
          WHERE id = ?
        `,
        [appointmentId],
      );

      /*
       * 5. Create Billing
       */
      if (Number(amount) > 0) {
        console.log("Insert Billing");

        await db.execute(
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
      }

      return {
        success: true,
        visitId,
      };
    } catch (err) {
      console.error("CREATE VISIT TRANSACTION FAILED:", err);
      console.error("Error message:", err?.message);
      console.error("Error stack:", err?.stack);

      throw err;
    }
  },
};
