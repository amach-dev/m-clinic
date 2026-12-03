export const PERMISSIONS = {
  PATIENTS: {
    VIEW: "patients.view",
    CREATE: "patients.create",
    EDIT: "patients.edit",
    DELETE: "patients.delete",
  },
  APPOINTMENTS: {
    VIEW: "appointments.view",
    CREATE: "appointments.create",
    EDIT: "appointments.edit",
    DELETE: "appointments.delete",
  },
  VISITS: {
    CREATE: "visits.create",
  },
  PRESCRIPTIONS: {
    PRINT: "prescriptions.print",
  },
  LAB_ORDERS: {
    PRINT: "labOrders.print",
  },
  BILLING: {
    VIEW: "billing.view",
    EDIT: "billing.edit",
    PAY: "billing.pay",
  },
  REPORTS: {
    VIEW: "reports.view",
  },
  NOTIFICATIONS: {
    VIEW: "notifications.view",
  },
  USERS: {
    VIEW: "users.view",
    CREATE: "users.create",
    EDIT: "users.edit",
    DEACTIVATE: "users.deactivate",
  },
  SETTINGS: {
    MANAGE: "settings.manage",
  },
  PERMISSIONS: {
    MANAGE: "permissions.manage",
  },
};

export const PERMISSION_GROUPS = [
  {
    key: "patients",
    permissions: Object.values(PERMISSIONS.PATIENTS),
  },
  {
    key: "appointments",
    permissions: Object.values(PERMISSIONS.APPOINTMENTS),
  },
  {
    key: "visits",
    permissions: Object.values(PERMISSIONS.VISITS),
  },
  {
    key: "prescriptions",
    permissions: Object.values(PERMISSIONS.PRESCRIPTIONS),
  },
  {
    key: "labOrders",
    permissions: Object.values(PERMISSIONS.LAB_ORDERS),
  },
  {
    key: "billing",
    permissions: Object.values(PERMISSIONS.BILLING),
  },
  {
    key: "reports",
    permissions: Object.values(PERMISSIONS.REPORTS),
  },
  {
    key: "notifications",
    permissions: Object.values(PERMISSIONS.NOTIFICATIONS),
  },
  {
    key: "users",
    permissions: Object.values(PERMISSIONS.USERS),
  },
  {
    key: "settings",
    permissions: Object.values(PERMISSIONS.SETTINGS),
  },
  {
    key: "permissions",
    permissions: Object.values(PERMISSIONS.PERMISSIONS),
  },
];
