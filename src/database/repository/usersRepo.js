import { getDatabase } from "../database";

export async function findUserByUsername(username) {
  const db = await getDatabase();

  const result = await db.select(
    `
      SELECT
        u.id,
        u.username,
        u.display_name,
        u.password_hash,
        u.is_active,
        u.created_at,
        u.updated_at,

        r.id AS role_id,
        r.key AS role_key

      FROM users u
      INNER JOIN roles r
        ON r.id = u.role_id

      WHERE u.username = ?
      LIMIT 1;
    `,
    [username],
  );

  return result[0] ?? null;
}

export async function findUserById(id) {
  const db = await getDatabase();

  const result = await db.select(
    `
      SELECT
        u.id,
        u.username,
        u.display_name,
        u.is_active,
        u.created_at,
        u.updated_at,

        r.id AS role_id,
        r.key AS role_key

      FROM users u
      INNER JOIN roles r
        ON r.id = u.role_id

      WHERE u.id = ?
      LIMIT 1;
    `,
    [id],
  );

  return result[0] ?? null;
}

export async function listUsers() {
  const db = await getDatabase();

  return db.select(`
    SELECT
      u.id,
      u.username,
      u.display_name,
      u.is_active,
      u.created_at,
      u.updated_at,

      r.id AS role_id,
      r.key AS role_key

    FROM users u
    INNER JOIN roles r
      ON r.id = u.role_id

    ORDER BY u.id DESC;
  `);
}

export async function createUser({
  username,
  displayName,
  passwordHash,
  roleId,
}) {
  const db = await getDatabase();

  const result = await db.execute(
    `
      INSERT INTO users (
        username,
        display_name,
        password_hash,
        role_id
      )
      VALUES (?, ?, ?, ?);
    `,
    [username, displayName, passwordHash, roleId],
  );

  return result.lastInsertId;
}

export async function updateUser({
  id,
  username,
  displayName,
  roleId,
}) {
  const db = await getDatabase();

  await db.execute(
    `
      UPDATE users
      SET
        username = ?,
        display_name = ?,
        role_id = ?,
        updated_at = CURRENT_TIMESTAMP

      WHERE id = ?;
    `,
    [username, displayName, roleId, id],
  );
}

export async function updateUserPassword(
  id,
  passwordHash,
) {
  const db = await getDatabase();

  await db.execute(
    `
      UPDATE users
      SET
        password_hash = ?,
        updated_at = CURRENT_TIMESTAMP

      WHERE id = ?;
    `,
    [passwordHash, id],
  );
}

export async function setUserActive(
  id,
  isActive,
) {
  const db = await getDatabase();

  await db.execute(
    `
      UPDATE users
      SET
        is_active = ?,
        updated_at = CURRENT_TIMESTAMP

      WHERE id = ?;
    `,
    [isActive ? 1 : 0, id],
  );
}

export async function deleteUser(id) {
  const db = await getDatabase();

  await db.execute(
    `
      DELETE FROM users
      WHERE id = ?;
    `,
    [id],
  );
}

export async function countActiveUsersByRoleKey(roleKey) {
  const db = await getDatabase();

  const result = await db.select(
    `
      SELECT COUNT(*) AS count
      FROM users u
      INNER JOIN roles r
        ON r.id = u.role_id
      WHERE r.key = ?
        AND u.is_active = 1;
    `,
    [roleKey],
  );

  return Number(result[0]?.count ?? 0);
}