export async function createAppointmentsTable(db) {
    await db.execute(`
        CREATE TABLE IF NOT EXISTS appointments (
            id INTEGER PRIMARY KEY AUTOINCREMENT,

            patient_id INTEGER NOT NULL,

            appointment_date TEXT NOT NULL,
            appointment_time TEXT NOT NULL,

            status TEXT NOT NULL
                CHECK(status IN (
                    'Scheduled',
                    'Completed',
                    'Cancelled',
                    'No Show'
                ))
                DEFAULT 'Scheduled',

            reason TEXT DEFAULT '',
            notes TEXT DEFAULT '',

            created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
            completed_at TEXT,
            updated_at TEXT,

            FOREIGN KEY (patient_id)
                REFERENCES patients(id));
    `);
    await db.execute(`
        CREATE INDEX IF NOT EXISTS idx_appointments_patient
            ON appointments(patient_id);

            CREATE INDEX IF NOT EXISTS idx_appointments_date
            ON appointments(appointment_date);
    `);

    console.log("✓ appointments table created");

}
