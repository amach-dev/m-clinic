export async function createLabOrdersTable(db) {
  await db.execute(`
    CREATE TABLE IF NOT EXISTS lab_orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,

      visit_id INTEGER NOT NULL,

      test_name TEXT NOT NULL,
      instructions TEXT DEFAULT '',

      external INTEGER NOT NULL DEFAULT 1,

      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT,

      FOREIGN KEY (visit_id)
        REFERENCES visits(id)
    );
  `);

  await db.execute(`
    CREATE INDEX IF NOT EXISTS idx_lab_orders_visit
      ON lab_orders(visit_id);
  `);

  console.log("✓ lab_orders table created");
}