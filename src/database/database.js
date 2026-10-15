import Database from "@tauri-apps/plugin-sql";

let dbPromise = null;

export async function getDatabase() {
  if (!dbPromise) {
    dbPromise = (async () => {
      const database = await Database.load("sqlite:clinic.db");
      await database.execute("PRAGMA foreign_keys = ON;");
      await database.execute("PRAGMA busy_timeout = 5000;");
      return database;
    })();
  }

  return dbPromise;
}
