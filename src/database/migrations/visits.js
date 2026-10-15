export async function createVisitsTable(db) {
    await db.execute(`
        CREATE TABLE IF NOT EXISTS visits (
            id INTEGER PRIMARY KEY AUTOINCREMENT,

            appointment_id INTEGER NOT NULL UNIQUE,

            diagnosis TEXT DEFAULT '',
            notes TEXT DEFAULT '',

            created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
            updated_at TEXT,

            FOREIGN KEY (appointment_id)
                REFERENCES appointments(id));
    `);


    console.log("✓ visits table created");

}
