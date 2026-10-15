export async function createSettingsTable(db) {
  await db.execute(`
    CREATE TABLE IF NOT EXISTS settings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      key TEXT NOT NULL UNIQUE,
      value TEXT
    );
  `);

  await db.execute(`
    INSERT OR IGNORE INTO settings (key, value)
    VALUES
      ('clinic_name', ''),
      ('clinic_logo', ''),
      ('clinic_phone', ''),
      ('clinic_phone2', ''),
      ('clinic_slogan', ''),
      ('doctor_name', ''),
      ('doctor_specialty', ''),
      ('clinic_address', ''),
      ('working_start', ''),
      ('working_end', ''),
      ('language', 'en');
  `);

  console.log("✓ settings table created");


}