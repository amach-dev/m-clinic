import api from "../api/api";

function mapDoctor(doctor) {
  return {
    id: doctor.id,
    userId: doctor.user_id,
    fullName: doctor.full_name,
    specialization: doctor.specialization,
    licenseNumber: doctor.license_number,
    phone: doctor.phone,
    isActive: doctor.is_active,
    isOnLeave: doctor.is_on_leave,
    createdAt: doctor.created_at,
    updatedAt: doctor.updated_at,
  };
}

function mapDoctorProfile(profile) {
  const statistics = profile.statistics ?? {};
  const nextAppointment = statistics.next_appointment;

  return {
    doctor: mapDoctor(profile.doctor),
    statistics: {
      appointmentsCount: statistics.appointments_count ?? 0,
      visitsCount: statistics.visits_count ?? 0,
      lastVisitAt: statistics.last_visit_at ?? null,
      nextAppointment: nextAppointment
        ? {
            id: nextAppointment.id,
            appointmentDate: nextAppointment.appointment_date,
            appointmentTime: nextAppointment.appointment_time,
            status: nextAppointment.status,
          }
        : null,
      balance: Number(statistics.balance ?? 0),
    },
    visits: (profile.visits ?? []).map((visit) => ({
      id: visit.id,
      appointmentId: visit.appointment_id,
      appointmentDate: visit.appointment_date,
      reason: visit.reason,
      patientId: visit.patient_id,
      patientName: visit.patient_name,
      diagnosis: visit.diagnosis,
      notes: visit.notes,
      createdAt: visit.created_at,
    })),
    billings: (profile.billings ?? []).map((billing) => ({
      id: billing.id,
      visitId: billing.visit_id,
      appointmentDate: billing.appointment_date,
      reason: billing.reason,
      patientId: billing.patient_id,
      patientName: billing.patient_name,
      amount: Number(billing.amount ?? 0),
      status: billing.status,
      createdAt: billing.created_at,
      paidAt: billing.paid_at,
    })),
  };
}

function mapDoctorTimeOff(timeOff) {
  return {
    id: timeOff.id,
    doctorId: timeOff.doctor_id,
    startAt: timeOff.start_at,
    endAt: timeOff.end_at,
    reason: timeOff.reason,
    createdAt: timeOff.created_at,
    doctorName: timeOff.doctor?.full_name ?? "",
    doctorSpecialization: timeOff.doctor?.specialization ?? "",
    doctor: timeOff.doctor
      ? {
          id: timeOff.doctor.id,
          fullName: timeOff.doctor.full_name,
          specialization: timeOff.doctor.specialization,
          phone: timeOff.doctor.phone,
          licenseNumber: timeOff.doctor.license_number,
        }
      : null,
  };
}

function requireId(id, label) {
  const parsedId = Number(id);

  if (!Number.isInteger(parsedId) || parsedId <= 0) {
    throw new Error(`${label} is required.`);
  }

  return parsedId;
}

function normalizeOptionalText(value) {
  if (value === undefined || value === null) {
    return value;
  }

  return value.trim() || null;
}

export async function fetchDoctorList({
  search,
  specialization,
  isActive,
  page = 1,
  limit = 20,
} = {}) {
  const params = {
    page: Math.max(1, Number(page) || 1),
    limit: Math.min(100, Math.max(1, Number(limit) || 20)),
  };

  if (search?.trim()) {
    params.search = search.trim();
  }

  if (specialization?.trim()) {
    params.specialization = specialization.trim();
  }

  if (typeof isActive === "boolean") {
    params.is_active = isActive;
  }

  const { data } = await api.get("/doctors/", { params });

  return {
    doctors: (data.items ?? []).map(mapDoctor),
    totalCount: data.total_count,
    totalPages: Math.ceil(data.total_count / data.limit),
    currentPage: data.page,
  };
}

export async function fetchDoctorOptions({
  search,
  specialization,
  limit = 50,
  appointmentDate,
} = {}) {
  const params = {
    limit: Math.min(100, Math.max(1, Number(limit) || 50)),
  };

  if (search?.trim()) {
    params.search = search.trim();
  }

  if (specialization?.trim()) {
    params.specialization = specialization.trim();
  }

  if (appointmentDate) {
    params.appointment_date = appointmentDate;
  }

  const { data } = await api.get("/doctors/options", {
    params,
  });

  return data.map((doctor) => ({
    value: String(doctor.id),
    label: doctor.full_name,
    specialization: doctor.specialization || "",
    isOnLeave: doctor.is_on_leave,
  }));
}

export async function getDoctorById(doctorId) {
  const id = requireId(doctorId, "Doctor ID");
  const { data } = await api.get(`/doctors/${id}`);

  return mapDoctor(data);
}

export async function getDoctorProfile(doctorId) {
  const id = requireId(doctorId, "Doctor ID");
  const { data } = await api.get(`/doctors/${id}/profile`);

  return mapDoctorProfile(data);
}

export async function createDoctor(formData) {
  const payload = {
    full_name: formData.fullName.trim(),
    specialization: formData.specialization.trim(),
    license_number: formData.licenseNumber?.trim() || null,
    phone: formData.phone?.trim() || null,
  };

  const { data } = await api.post("/doctors/", payload);

  return mapDoctor(data);
}

export async function updateDoctor(doctorId, formData) {
  const id = requireId(doctorId, "Doctor ID");
  const payload = {};

  if ("fullName" in formData) {
    const fullName = normalizeOptionalText(formData.fullName);
    if (fullName !== undefined) {
      payload.full_name = fullName;
    }
  }

  if ("specialization" in formData) {
    const specialization = normalizeOptionalText(formData.specialization);
    if (specialization !== undefined) {
      payload.specialization = specialization;
    }
  }

  if ("licenseNumber" in formData && formData.licenseNumber !== undefined) {
    payload.license_number = normalizeOptionalText(formData.licenseNumber);
  }

  if ("phone" in formData && formData.phone !== undefined) {
    payload.phone = normalizeOptionalText(formData.phone);
  }

  if (Object.keys(payload).length === 0) {
    throw new Error("At least one doctor field must be provided.");
  }

  const { data } = await api.patch(`/doctors/${id}`, payload);

  return mapDoctor(data);
}

export async function updateDoctorStatus(doctorId, isActive) {
  const id = requireId(doctorId, "Doctor ID");

  if (typeof isActive !== "boolean") {
    throw new Error("Doctor status must be a boolean.");
  }

  const { data } = await api.patch(`/doctors/${id}/status`, {
    is_active: isActive,
  });

  return mapDoctor(data);
}

export async function setDoctorUser(doctorId, userId) {
  const id = requireId(doctorId, "Doctor ID");
  const linkedUserId =
    userId === null || userId === "" ? null : requireId(userId, "User ID");
  const { data } = await api.patch(`/doctors/${id}/user`, {
    user_id: linkedUserId,
  });

  return mapDoctor(data);
}

export async function fetchDoctorTimeOffs(doctorId, filters = {}) {
  const id = requireId(doctorId, "Doctor ID");
  const params = {};

  if (filters.startFrom) {
    params.start_from = filters.startFrom;
  }

  if (filters.endBefore) {
    params.end_before = filters.endBefore;
  }

  const { data } = await api.get(`/doctors/${id}/time-offs/`, {
    params,
  });

  return data.map(mapDoctorTimeOff);
}

export async function fetchAllDoctorTimeOffs({
  search,
  page = 1,
  limit = 20,
} = {}) {
  const params = {
    page: Math.max(1, Number(page) || 1),
    limit: Math.min(100, Math.max(1, Number(limit) || 20)),
  };

  if (search?.trim()) {
    params.search = search.trim();
  }

  const { data } = await api.get("/doctors/time-offs/", { params });

  return {
    timeOffs: (data.items ?? []).map(mapDoctorTimeOff),
    totalCount: data.total_count,
    totalPages: Math.ceil(data.total_count / data.limit),
    currentPage: data.page,
  };
}

export async function createDoctorTimeOff(doctorId, formData) {
  const id = requireId(doctorId, "Doctor ID");
  const payload = {
    start_at: formData.startAt,
    end_at: formData.endAt,
    reason: formData.reason?.trim() || null,
  };
  const { data } = await api.post(
    `/doctors/${id}/time-offs/`,
    payload,
  );

  return mapDoctorTimeOff(data);
}

export async function updateDoctorTimeOff(doctorId, timeOffId, formData) {
  const id = requireId(doctorId, "Doctor ID");
  const offId = requireId(timeOffId, "Time off ID");
  const payload = {};

  if ("startAt" in formData) {
    payload.start_at = formData.startAt;
  }

  if ("endAt" in formData) {
    payload.end_at = formData.endAt;
  }

  if ("reason" in formData) {
    payload.reason = formData.reason?.trim() || null;
  }

  if (Object.keys(payload).length === 0) {
    throw new Error("At least one time-off field must be provided.");
  }

  const { data } = await api.patch(
    `/doctors/${id}/time-offs/${offId}`,
    payload,
  );

  return mapDoctorTimeOff(data);
}

export async function removeDoctorTimeOff(doctorId, timeOffId) {
  const id = requireId(doctorId, "Doctor ID");
  const offId = requireId(timeOffId, "Time off ID");

  await api.delete(`/doctors/${id}/time-offs/${offId}`);

  return true;
}
