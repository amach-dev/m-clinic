import { getDatabase } from "./database";
import { createAppMetadataTable } from "./migrations/appMetadata";
import { createUsersTables } from "./migrations/users";
import { createSettingsTable } from "./migrations/settings";
import { createPatientsTable } from "./migrations/patients";
import { createAppointmentsTable } from "./migrations/appointments";
import { createVisitsTable } from "./migrations/visits";
import { createBillingTable } from "./migrations/billing";
import { createPrescriptionsTable } from "./migrations/prescriptions";
import { createLabOrdersTable } from "./migrations/labOrders";

export async function migrate() {
  const db = await getDatabase();

  await createAppMetadataTable(db);
  await createUsersTables(db);
  await createSettingsTable(db);
  await createPatientsTable(db);
  await createAppointmentsTable(db);
  await createVisitsTable(db);
  await createBillingTable(db);
  await createPrescriptionsTable(db);
  await createLabOrdersTable(db);

  console.log("✓ Database initialized");
}
