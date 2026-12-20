export const REALTIME_EVENT_NAME = "clinic:realtime-event";
export const REALTIME_CONNECTED_EVENT_NAME = "clinic:realtime-connected";
export const REALTIME_DISCONNECTED_EVENT_NAME = "clinic:realtime-disconnected";

export const REALTIME_EVENTS = Object.freeze({
    APPOINTMENTS_CREATED: "appointments.created",
    APPOINTMENTS_UPDATED: "appointments.updated",
    APPOINTMENTS_DELETED: "appointments.deleted",
    DOCTORS_UPDATED: "doctors.updated",
    DOCTOR_TIME_OFFS_UPDATED: "doctor_time_offs.updated",
    BACKUPS_CREATED: "backups.created",
    BACKUPS_DELETED: "backups.deleted",
    BILLINGS_CREATED: "billings.created",
    BILLINGS_UPDATED: "billings.updated",
    BILLINGS_PAY: "billings.pay",
    LAB_ORDERS_CREATED: "lab_orders.created",
    NOTIFICATIONS_CREATED: "notifications.created",
    NOTIFICATIONS_UPDATED: "notifications.updated",
    NOTIFICATIONS_READ_ALL: "notifications.read_all",
    PATIENTS_CREATED: "patients.created",
    PATIENTS_UPDATED: "patients.updated",
    PATIENTS_DELETED: "patients.deleted",
    PRESCRIPTIONS_CREATED: "prescriptions.created",
    SETTINGS_UPDATED: "settings.updated",
    USERS_CREATED: "users.created",
    USERS_UPDATED: "users.updated",
    USERS_PERMISSIONS_UPDATED: "users.permissions_updated",
    VISITS_CREATED: "visits.created",
    VISITS_UPDATED: "visits.updated"
});
