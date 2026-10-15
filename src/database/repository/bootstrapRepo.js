import { getDatabase } from "../database";

export async function hasUsers() {
  const db = await getDatabase();

  const result = await db.select(`
    SELECT COUNT(*) AS count
    FROM users;
  `);

  return Number(result[0]?.count ?? 0) > 0;
}

export async function getRoleByKey(key) {
  const db = await getDatabase();

  const result = await db.select(
    `
      SELECT
        id,
        key
      FROM roles
      WHERE key = ?
      LIMIT 1;
    `,
    [key],
  );

  return result[0] ?? null;
}