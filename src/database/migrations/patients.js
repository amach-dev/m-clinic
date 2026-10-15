export async function createPatientsTable(db) {
  await db.execute(`
    CREATE TABLE IF NOT EXISTS patients (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        first_name TEXT NOT NULL,
        last_name TEXT NOT NULL,
        gender TEXT CHECK (gender IN ('M', 'F')),
        birth_date TEXT,
        phone TEXT DEFAULT '',
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT
    );
  `);

  await db.execute(`
    CREATE INDEX IF NOT EXISTS idx_patients_name
    ON patients(first_name, last_name);
  `);

  console.log("✓ patients table created");
  }
  export async function updatePatientsTable(db) {

    await db.execute("BEGIN TRANSACTION");

  try {

    await db.execute(`
      ALTER TABLE patients RENAME TO patients_old;
    `);

    await db.execute(`
      CREATE TABLE patients (
        id INTEGER PRIMARY KEY AUTOINCREMENT,

        first_name TEXT NOT NULL,
        last_name TEXT NOT NULL,

        gender TEXT CHECK(gender IN ('M','F')),

        birth_date TEXT,

        phone TEXT DEFAULT '',


        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT
      );
    `);

    await db.execute(`
      INSERT INTO patients (
        id,
        first_name,
        last_name,
        gender,
        birth_date,
        phone,
        created_at,
        updated_at
      )
      SELECT
        id,
        first_name,
        last_name,
        gender,
        birth_date,
        phone,
        created_at,
        updated_at
      FROM patients_old;
    `);

    await db.execute(`
      DROP TABLE patients_old;
    `);

    await db.execute("COMMIT");
    
    
    console.log("Patients table updated successfully");
  } catch (error) {

    await db.execute("ROLLBACK");
    throw error;
  }
}



