import { getDatabase } from "../database";

export async function listRoles() {
  const db = await getDatabase();

  return db.select(`
    SELECT
      r.id,
      r.key,
      r.created_at,
      COUNT(u.id) AS user_count
    FROM roles r
    LEFT JOIN users u
      ON u.role_id = r.id
    GROUP BY
      r.id,
      r.key,
      r.created_at
    ORDER BY r.id ASC;
  `);
}

export async function findRoleById(id) {
  const db = await getDatabase();

  const result = await db.select(
    `
      SELECT
        id,
        key,
        created_at
      FROM roles
      WHERE id = ?
      LIMIT 1;
    `,
    [id],
  );

  return result[0] ?? null;
}

export async function listPermissions() {
  const db = await getDatabase();

  return db.select(`
    SELECT
      id,
      key,
      created_at
    FROM permissions
    ORDER BY key ASC;
  `);
}

export async function listPermissionsByRoleId(roleId) {
  const db = await getDatabase();

  return db.select(
    `
      SELECT
        p.id,
        p.key,
        p.created_at
      FROM role_permissions rp
      INNER JOIN permissions p
        ON p.id = rp.permission_id
      WHERE rp.role_id = ?
      ORDER BY p.key ASC;
    `,
    [roleId],
  );
}

export async function replaceRolePermissions(
  roleId,
  permissionIds,
) {
  const db = await getDatabase();

  await db.execute(
    `
      DELETE FROM role_permissions
      WHERE role_id = ?;
    `,
    [roleId],
  );

  if (!permissionIds.length) {
    return;
  }

  const placeholders = permissionIds
    .map(() => "(?, ?)")
    .join(", ");

  const values = permissionIds.flatMap(
    (permissionId) => [roleId, permissionId],
  );

  await db.execute(
    `
      INSERT INTO role_permissions (
        role_id,
        permission_id
      )
      VALUES ${placeholders};
    `,
    values,
  );
}

export async function countRoleUsers(roleId) {
  const db = await getDatabase();

  const result = await db.select(
    `
      SELECT COUNT(*) AS count
      FROM users
      WHERE role_id = ?;
    `,
    [roleId],
  );

  return Number(result[0]?.count ?? 0);
}