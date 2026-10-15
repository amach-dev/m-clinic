import { patientRepo } from "../database/repository/patientRepo";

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

export async function fetchPatientList(filters) {
  const { patients, totalCount } = await patientRepo.getList(filters);

  // Map to UI-friendly camelCase objects and apply calculations
  const mappedPatients = patients.map(p => ({
    ...p,
    gender: formatGenderForUi(p.gender),
    age: calculateAge(p.birthDate)
  }
));

  return {
    patients: mappedPatients,
    totalCount,
    totalPages: Math.ceil(totalCount / 15),
  };
}

export async function getPatientOptions() {
  const patients = await patientRepo.getAll();
  
  return patients
    .map(p => ({
      value: String(p.id),
      label: `${p.firstName} ${p.lastName}`,
    }))
    .sort((a, b) => a.label.localeCompare(b.label)); // Sort alphabetically
}

export async function createPatient(formData) {
  // Prepare data for DB (translate UI gender to DB gender)
  const dbPayload = {
    ...formData,
    genderDbValue: formatGenderForDb(formData.gender),
    birthDate: formatBirthDateForDb(formData.birthDate),

  };

  // Send to Repo
  const newPatient = await patientRepo.create(dbPayload);

  // Return formatted data back to UI
  return {
    ...newPatient,
    gender: formatGenderForUi(newPatient.gender),
    age: calculateAge(newPatient.birthDate),
  };
}

export async function removePatient(id) {
  return await patientRepo.delete(id);
}

export async function fetchProfileData(patientId) {
  const patient = await patientRepo.getById(patientId);
  if (!patient) throw new Error("Patient not found");

  const stats = await patientRepo.getProfileStats(patientId);
  const visits = await patientRepo.getProfileVisits(patientId);
  const billing = await patientRepo.getProfileBilling(patientId);

  return {
    patient: {
      ...patient,
      gender: formatGenderForUi(patient.gender),
      age: calculateAge(patient.birthDate),
    },

    stats: {
      ...stats,

      upcomingAppointment: stats.upcomingAppointment
        ? {
            ...stats.upcomingAppointment,
            appointmentTime: formatTimeString(
              stats.upcomingAppointment.appointmentTime
            ),
          }
        : null,
    },

    visits,
    billing,
  };
}

export async function updatePatient(patientId,formData) {
  // Prepare data for DB (translate UI gender to DB gender)
  const dbPayload = {
    ...formData,
    genderDbValue: formatGenderForDb(formData.gender),
    birthDate: formatBirthDateForDb(formData.birthDate),

  };

  // Send to Repo
  const editedPatient = await patientRepo.update(patientId,dbPayload);

  // Return formatted data back to UI
  return {
    ...editedPatient,
    gender: formatGenderForUi(editedPatient.gender),
    age: calculateAge(editedPatient.birthDate),
  };
}

export async function getPatientById(patientId){
  const patient = await patientRepo.getById(patientId);
  if(!patient) throw new Error("Patient not found");

  return {
    patient: {
      ...patient,
      gender: formatGenderForUi(patient.gender),
      age: calculateAge(patient.birthDate),
      fullName: `${patient.firstName} ${patient.lastName}`,
      createdAt: formatDateTime(patient.createdAt),

    },
  }
}