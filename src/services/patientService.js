  import api from "../api/api";
  import { formatDateTime, formatTimeString } from "../utils/dateUtils";

  // --- Business Logic Helpers ---

  function calculateAge(birthDate) {
    if (!birthDate) return null;

    const birth = new Date(`${birthDate}T00:00:00`);
    const today = new Date();

    if (Number.isNaN(birth.getTime()) || birth > today) {
      return null;
    }

    const days = Math.floor(
      (today.getTime() - birth.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (days < 30) {
      return {
        value: days,
        unit: "day",
      };
    }

    let months =
      (today.getFullYear() - birth.getFullYear()) * 12 +
      (today.getMonth() - birth.getMonth());

    if (today.getDate() < birth.getDate()) {
      months--;
    }

    if (months < 12) {
      return {
        value: months,
        unit: "month",
      };
    }

    let years = today.getFullYear() - birth.getFullYear();

    if (
      today.getMonth() < birth.getMonth() ||
      (today.getMonth() === birth.getMonth() &&
        today.getDate() < birth.getDate())
    ) {
      years--;
    }

    return {
      value: years,
      unit: "year",
    };
  }

  function formatBirthDateForDb(birthDate) {
    if (!birthDate) return null;

    const date = new Date(birthDate);
    
    if (isNaN(date.getTime())) return null;

    const today = new Date();
    const minDate = new Date();
    minDate.setFullYear(today.getFullYear() - 120); 

    if (date > today || date < minDate) {
      console.log("Invalid birth date:", birthDate);
      throw new Error("Cannot set birth date in the future or more than 120 years ago.");
    }
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }


  function formatGenderForDb(gender) {
    const val = String(gender || "").trim().toLowerCase();
    if (val === "male" || val === "m") return "M";
    if (val === "female" || val === "f") return "F";
    return "";
  }

  function formatGenderForUi(rawGender) {
    if (!rawGender) return "";
    const val = String(rawGender).trim().toLowerCase();
    if (val === "m" || val === "male") return "Male";
    if (val === "f" || val === "female") return "Female";
    return String(rawGender).trim();
  }

  // --- Public Service Functions ---

  export async function fetchPatientList(filters = {}) {
    const page = Math.max(1, Number(filters.page) || 1);
    const limit = 15;
    const search = String(filters.search ?? "").trim();

    const { data } = await api.get("/patients/", {
      params: {
        page,
        limit,
        ...(search ? { search } : {}),
      },
    });

    const mappedPatients = data.items.map((p) => ({
      id: p.id,
      firstName: p.first_name,
      lastName: p.last_name,
      gender: formatGenderForUi(p.gender),
      birthDate: p.birth_date,
      phone: p.phone,
      createdAt: p.created_at,
      balance: Number(p.balance ?? 0),
      age: calculateAge(p.birth_date),
    }));

    return {
      patients: mappedPatients,
      totalCount: data.total_count,
      totalPages: Math.ceil(
        data.total_count / data.limit
      ),
    };
  }

  export async function getPatientOptions(search = "") {
    const params = {
      limit: 100,
    };

    const normalizedSearch = String(search).trim();

    if (normalizedSearch) {
      params.search = normalizedSearch;
    }

    const { data } = await api.get("/patients/options", {
      params,
    });

    return data
      .map((patient) => ({
        value: String(patient.id),
        label: `${patient.first_name} ${patient.last_name}`,
      }))
      .sort((a, b) => a.label.localeCompare(b.label));
  }

  export async function createPatient(formData) {
    const payload = {
      first_name: formData.firstName,
      last_name: formData.lastName,
      phone: formData.phone || null,
      birth_date: formatBirthDateForDb(formData.birthDate),
      gender: formatGenderForDb(formData.gender),
    };

    const { data } = await api.post("/patients/", payload);

    return {
      id: data.id,
      firstName: data.first_name,
      lastName: data.last_name,
      phone: data.phone,
      birthDate: data.birth_date,
      gender: formatGenderForUi(data.gender),
      createdAt: data.created_at,
      age: calculateAge(data.birth_date),
    };
  }

  export async function removePatient(id) {
    await api.delete(`/patients/${id}`);
    return true;
  }

  export async function fetchProfileData(patientId) {
    const { data } = await api.get(
      `/patients/${patientId}/profile`
    );

    if (!data.patient) {
      throw new Error("Patient not found");
    }

    const p = data.patient;
    const s = data.statistics;
    const next = s.next_appointment;

    return {
      patient: {
        id: p.id,
        firstName: p.first_name,
        lastName: p.last_name,
        phone: p.phone,
        birthDate: p.birth_date,
        gender: formatGenderForUi(p.gender),
        createdAt: p.created_at,
        age: calculateAge(p.birth_date),
      },

      stats: {
        totalAppointments: Number(s.appointments_count ?? 0),
        totalVisits: Number(s.visits_count ?? 0),
        lastVisitDate: s.last_visit_at,

        upcomingAppointment: next
          ? {
              id: next.id,
              appointmentDate: next.appointment_date,
              appointmentTime: formatTimeString(
                next.appointment_time
              ),
              status: next.status,
            }
          : null,

        outstandingBalance: Number(s.balance ?? 0),
      },

      visits: (data.visits ?? []).map((v) => ({
        id: v.id,
        appointmentId: v.appointment_id,
        appointmentDate: v.appointment_date,
        reason: v.reason,
        diagnosis: v.diagnosis,
        visitNotes: v.notes,
        createdAt: v.created_at,
      })),

      billing: (data.billings ?? []).map((b) => ({
        id: b.id,
        visitId: b.visit_id,
        appointmentDate: b.appointment_date,
        reason: b.reason,
        amount: Number(b.amount ?? 0),
        status:
          String(b.status).toLowerCase() === "paid"
            ? "Paid"
            : "Unpaid",
        createdAt: b.created_at,
        paidAt: b.paid_at,
      })),
    };
  }

  export async function updatePatient(patientId, formData) {
    const payload = {};

    if ("firstName" in formData) {
      payload.first_name = formData.firstName;
    }

    if ("lastName" in formData) {
      payload.last_name = formData.lastName;
    }

    if ("phone" in formData) {
      payload.phone = formData.phone?.trim() || null;
    }

    if ("birthDate" in formData) {
      payload.birth_date = formatBirthDateForDb(formData.birthDate);
    }

    if ("gender" in formData) {
      payload.gender = formatGenderForDb(formData.gender);
    }

    const { data } = await api.patch(
      `/patients/${patientId}`,
      payload
    );

    return {
      id: data.id,
      firstName: data.first_name,
      lastName: data.last_name,
      phone: data.phone,
      birthDate: data.birth_date,
      gender: formatGenderForUi(data.gender),
      createdAt: data.created_at,
      age: calculateAge(data.birth_date),
    };
  }

export async function getPatientById(patientId) {
    try {
      const { data } = await api.get(`/patients/${patientId}`);

      return {
        patient: {
          id: data.id,
          firstName: data.first_name,
          lastName: data.last_name,
          phone: data.phone,
          birthDate: data.birth_date,
          gender: formatGenderForUi(data.gender),
          age: calculateAge(data.birth_date),
          fullName: `${data.first_name} ${data.last_name}`,
          createdAt: formatDateTime(data.created_at),
        },
      };
    } catch (error) {
      if (error.response?.status === 404) {
        throw new Error("Patient not found");
      }

      throw error;
    }
  }