export async function createUsersTables(db) {
  // =========================
  // Roles
  // =========================
  await db.execute(`
    CREATE TABLE IF NOT EXISTS roles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      key TEXT NOT NULL UNIQUE,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // =========================
  // Permissions
  // =========================
  await db.execute(`
    CREATE TABLE IF NOT EXISTS permissions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      key TEXT NOT NULL UNIQUE,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // =========================
  // Users
  // =========================
  await db.execute(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,

      username TEXT NOT NULL UNIQUE,
      display_name TEXT NOT NULL,

      password_hash TEXT NOT NULL,

      role_id INTEGER NOT NULL,

      is_active INTEGER NOT NULL DEFAULT 1
        CHECK (is_active IN (0, 1)),

      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT,

      FOREIGN KEY (role_id)
        REFERENCES roles(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT
    );
  `);

  // =========================
  // Role Permissions
  // =========================
  await db.execute(`
    CREATE TABLE IF NOT EXISTS role_permissions (
      role_id INTEGER NOT NULL,
      permission_id INTEGER NOT NULL,

      PRIMARY KEY (role_id, permission_id),

      FOREIGN KEY (role_id)
        REFERENCES roles(id)
        ON DELETE CASCADE,

      FOREIGN KEY (permission_id)
        REFERENCES permissions(id)
        ON DELETE CASCADE
    );
  `);



  // =========================
  // Indexes
  // =========================
  await db.execute(`
    CREATE INDEX IF NOT EXISTS idx_users_role
    ON users(role_id);
  `);

  await db.execute(`
    CREATE INDEX IF NOT EXISTS idx_users_active
    ON users(is_active);
  `);

  // =========================
  // Default Roles
  // =========================
  const roleKeys = ["admin", "doctor", "receptionist"];

  for (const key of roleKeys) {
    await db.execute(
      `
        INSERT OR IGNORE INTO roles (key)
        VALUES (?);
      `,
      [key],
    );
  }

  // =========================
  // Default Permissions
  // =========================
  const permissionKeys = [
    "patients.view",
    "patients.create",
    "patients.edit",
    "patients.delete",

    "appointments.view",
    "appointments.create",
    "appointments.edit",
    "appointments.delete",

    "visits.create",

    "prescriptions.print",

    "labOrders.print",

    "billing.view",
    "billing.edit",
    "billing.markAsPaid",

    "reports.view",

    "users.view",
    "users.create",
    "users.edit",
    "users.delete",

    "settings.manage",
  ];

  for (const key of permissionKeys) {
    await db.execute(
      `
        INSERT OR IGNORE INTO permissions (key)
        VALUES (?);
      `,
      [key],
    );
  }



  // =========================
  // Admin Permissions
  // =========================
  await db.execute(`
    INSERT OR IGNORE INTO role_permissions (
      role_id,
      permission_id
    )
    SELECT
      r.id,
      p.id
    FROM roles r
    CROSS JOIN permissions p
    WHERE r.key = 'admin'
      AND NOT EXISTS (
        SELECT 1 FROM app_metadata
        WHERE key = 'default_role_permissions_seeded'
      );
  `);

  // =========================
  // Doctor Permissions
  // =========================
  await db.execute(`
    INSERT OR IGNORE INTO role_permissions (
      role_id,
      permission_id
    )
    SELECT
      r.id,
      p.id
    FROM roles r
    JOIN permissions p
      ON p.key IN (

        'patients.view',
        'patients.create',
        'patients.edit',
        'patients.delete',

        'appointments.view',
        'appointments.create',
        'appointments.edit',
        'appointments.delete',

        'visits.create',

        'prescriptions.print',

        'labOrders.print',

        'billing.view',
        'billing.markAsPaid',

        'reports.view',

        'settings.manage'
      )
    WHERE r.key = 'doctor'
      AND NOT EXISTS (
        SELECT 1 FROM app_metadata
        WHERE key = 'default_role_permissions_seeded'
      );
  `);

  // =========================
  // Receptionist Permissions
  // =========================
  await db.execute(`
    INSERT OR IGNORE INTO role_permissions (
      role_id,
      permission_id
    )
    SELECT
      r.id,
      p.id
    FROM roles r
    JOIN permissions p
      ON p.key IN (

        'patients.view',
        'patients.create',
        'patients.edit',
        'patients.delete',

        'appointments.view',
        'appointments.create',
        'appointments.edit',
        'appointments.delete',

        'prescriptions.print',

        'labOrders.print',


        'billing.view',
        'billing.markAsPaid',

        'reports.view'

      )
    WHERE r.key = 'receptionist'
      AND NOT EXISTS (
        SELECT 1 FROM app_metadata
        WHERE key = 'default_role_permissions_seeded'
      );
  `);

  await db.execute(`
    INSERT OR IGNORE INTO app_metadata (key, value)
    VALUES ('default_role_permissions_seeded', 'true');
  `);

  console.log("✓ users, roles and permissions tables created");
}
