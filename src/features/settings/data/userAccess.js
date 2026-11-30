export const PERMISSION_GROUPS = [
  {
    key: "patients",
    permissions: [
      "patients.view",
      "patients.create",
      "patients.edit",
      "patients.delete",
    ],
  },
  {
    key: "appointments",
    permissions: [
      "appointments.view",
      "appointments.create",
      "appointments.edit",
      "appointments.delete",
    ],
  },
  {
    key: "visits",
    permissions: ["visits.create"],
  },
  {
    key: "prescriptions",
    permissions: [
      "prescriptions.print",
    ],
  },
  {
    key: "labOrders",
    permissions: ["labOrders.print"],
  },
  {
    key: "billing",
    permissions: ["billing.view", "billing.edit", "billing.pay"],
  },
  {
    key: "reports",
    permissions: ["reports.view"],
  },
  {
    key: "users",
    permissions: [
      "users.view",
      "users.create",
      "users.edit",
      "users.deactivate",
    ],
  },
  {
    key: "settings",
    permissions: ["settings.manage"],
  },
  {
    key: "permissions",
    permissions: ["permissions.manage"],
  },
];

const everyPermission = PERMISSION_GROUPS.flatMap((group) => group.permissions);
