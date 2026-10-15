import { getDatabase } from "../database";

function mapRowToLabOrder(row) {
  if (!row) return null;

  return {
    id: row.id,
    visitId: row.visit_id,
    testName: row.test_name,
    instructions: row.instructions,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export const labOrderRepo = {
  async getAll(db = null) {
    db ??= await getDatabase();

    const rows = await db.select(`
      SELECT *
      FROM lab_orders
      ORDER BY id
    `);

    return rows.map(mapRowToLabOrder);
  },

  async getById(id, db = null) {
    db ??= await getDatabase();

    const result = await db.select(
      `
        SELECT *
        FROM lab_orders
        WHERE id = ?
      `,
      [id],
    );

    return result.length ? mapRowToLabOrder(result[0]) : null;
  },

  async create(labOrder, db = null) {
    db ??= await getDatabase();

    const result = await db.execute(
      `
        INSERT INTO lab_orders (
          visit_id,
          test_name,
          instructions
        )
        VALUES (?, ?, ?)
      `,
      [
        labOrder.visitId,
        labOrder.testName,
        labOrder.instructions,
      ],
    );

    const inserted = await db.select(
      `SELECT * FROM lab_orders WHERE id = ?`,
      [result.lastInsertId],
    );

    return inserted.length ? mapRowToLabOrder(inserted[0]) : null;
  },

  async update(editingId, labOrder, db = null) {
    db ??= await getDatabase();

    const result = await db.execute(
      `
        UPDATE lab_orders
        SET
          visit_id = ?,
          test_name = ?,
          instructions = ?,
          updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `,
      [
        labOrder.visitId,
        labOrder.testName,
        labOrder.instructions,
        editingId,
      ],
    );

    if (result.rowsAffected === 0) {
      return null;
    }

    const updated = await db.select(
      `SELECT * FROM lab_orders WHERE id = ?`,
      [editingId],
    );

    return updated.length ? mapRowToLabOrder(updated[0]) : null;
  },

  async delete(id, db = null) {
    db ??= await getDatabase();

    const result = await db.execute(
      `
        DELETE FROM lab_orders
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
        FROM lab_orders
        WHERE visit_id = ?
        ORDER BY created_at DESC
      `,
      [visitId],
    );

    return result.map(mapRowToLabOrder);
  },
}