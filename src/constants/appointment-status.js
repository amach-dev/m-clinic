export const AppointmentStatus = {
  SCHEDULED: "Scheduled",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
  NO_SHOW: "No Show",
};

export const ALLOWED_STATUSES = [
  AppointmentStatus.NO_SHOW,
  AppointmentStatus.CANCELLED,
];

export const APPOINTMENT_STATUS_COLORS = {
  [AppointmentStatus.SCHEDULED]: "#3B82F6",
  [AppointmentStatus.NO_SHOW]: "#F59E0B",
  [AppointmentStatus.CANCELLED]: "#EF4444",
  [AppointmentStatus.COMPLETED]: "#10B981",
};

export const APPOINTMENT_STATUS_KEYS = {
  [AppointmentStatus.SCHEDULED]: "statuses.scheduled",
  [AppointmentStatus.COMPLETED]: "statuses.completed",
  [AppointmentStatus.CANCELLED]: "statuses.cancelled",
  [AppointmentStatus.NO_SHOW]: "statuses.noShow",
};