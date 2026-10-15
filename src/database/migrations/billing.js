export async function createBillingTable(db) {
  await db.execute(`
    CREATE TABLE IF NOT EXISTS billing (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      appointment_id INTEGER NOT NULL UNIQUE,
      amount REAL NOT NULL DEFAULT 0,
      status TEXT NOT NULL CHECK(status IN ('Paid', 'Unpaid')) DEFAULT 'Unpaid',
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      paid_at TEXT,
      FOREIGN KEY (appointment_id)
        REFERENCES appointments(id)
    );
  `);

  await db.execute(`
    CREATE INDEX IF NOT EXISTS idx_billing_appointment
      ON billing(appointment_id);

    CREATE INDEX IF NOT EXISTS idx_billing_status
      ON billing(status);
  `);

  console.log("✓ billing table created");
}
