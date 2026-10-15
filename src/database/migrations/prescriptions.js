export async function createPrescriptionsTable(db) {
  await db.execute(`
    CREATE TABLE IF NOT EXISTS prescriptions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      visit_id INTEGER NOT NULL,
      medicine_name TEXT NOT NULL,
      dosage TEXT  DEFAULT '',
      frequency TEXT NOT NULL,
      duration TEXT  DEFAULT '',
      instructions TEXT DEFAULT '',
      quantity TEXT DEFAULT '',
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT,
      FOREIGN KEY (visit_id)
        REFERENCES visits(id)
    );
  `);

  await db.execute(`
    CREATE INDEX IF NOT EXISTS idx_prescriptions_visit
      ON prescriptions(visit_id);
  `);

  console.log("✓ prescriptions table created");
}
