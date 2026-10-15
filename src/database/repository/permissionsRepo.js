import { getDatabase } from "../database";

export async function getUserPermissions(userId) {
  const db = await getDatabase();

  const result = await db.select(
    `
      SELECT
        p.key

      FROM users u

      INNER JOIN role_permissions rp
        ON rp.role_id = u.role_id

      INNER JOIN permissions p
        ON p.id = rp.permission_id

      WHERE u.id = ?
        AND u.is_active = 1

      ORDER BY p.key;
    `,
    [userId],
  );

  return result.map((permission) => permission.key);
}