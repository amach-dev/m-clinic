import { getDatabase } from "../database";

export const settingsRepo = {
  async getAll() {
    const db = await getDatabase();

    return await db.select(`
      SELECT *
      FROM settings
      ORDER BY id
    `);
  },

  async get(key) {
    const db = await getDatabase();

    const result = await db.select(
      `
      SELECT value
      FROM settings
      WHERE key = ?
      `,
      [key]
    );

    return result.length ? result[0].value : null;
  },

  async set(key, value) {
    const db = await getDatabase();

    await db.execute(
      `
      UPDATE settings
      SET value = ?
      WHERE key = ?
      `,
      [value, key]
    );
  },

  async updateMany(settings) {
  if (!Array.isArray(settings) || settings.length === 0) {
    return;
  }

  const db = await getDatabase();

  const cases = settings
    .map(() => "WHEN ? THEN ?")
    .join("\n");

  const keys = settings
    .map(({ key }) => key);

  const caseParams = settings.flatMap(({ key, value }) => [
    key,
    value,
  ]);

  const params = [
    ...caseParams,
    ...keys,
  ];

  await db.execute(
    `
    UPDATE settings
    SET value = CASE key
      ${cases}
    END
    WHERE key IN (${keys.map(() => "?").join(", ")})
    `,
    params
  );
},
};