import { useState, useEffect, useCallback } from "react";
import { getPatientOptions } from "../services/patientService";
import * as appointmentService from "../services/appointmentService";
import {
  REALTIME_EVENT_NAME,
  REALTIME_EVENTS,
} from "../constants/realtimeEvents";

export default function useAppointments() {
  const today = new Date().toISOString().split("T")[0];

  const [selectedDate, setSelectedDate] = useState(today);
  const [formattedDate, setFormattedDate] = useState("");
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // 1. Fetch Appointments (Simple fetch -> Hook calls Repo directly)
  const fetchAppointments = useCallback(async (date) => {
  try {
    setError(null);

    const rows = await appointmentService.fetchAppointmentsByDate(date);

    setAppointments(
      rows.map((row) => ({
        ...row,
        doctorId: row.doctor_id,
        doctorName: row.doctor?.full_name ?? row.doctor_name ?? "",
        formattedTime: formatTimeString(row.appointment_time),
        patientName: getPatientDisplayName(row.patient),
      })),
    );

    setFormattedDate(
      rows.length > 0
        ? formatDateString(rows[0].appointment_date)
        : "",
    );
  } catch (err) {
    setError(err.message);
  } finally {
    setLoading(false);
  }
}, []);

  useEffect(() => {
    setLoading(true);
    fetchAppointments(selectedDate);
  }, [selectedDate, fetchAppointments]);

  useEffect(() => {
    const appointmentEventTypes = new Set([
      REALTIME_EVENTS.APPOINTMENTS_CREATED,
      REALTIME_EVENTS.APPOINTMENTS_UPDATED,
      REALTIME_EVENTS.APPOINTMENTS_DELETED,
    ]);

    const handleRealtimeEvent = (event) => {
      if (!appointmentEventTypes.has(event.detail?.type)) {
        return;
      }

      fetchAppointments(selectedDate);
    };

    window.addEventListener(
      REALTIME_EVENT_NAME,
      handleRealtimeEvent
    );

    return () => {
      window.removeEventListener(
        REALTIME_EVENT_NAME,
        handleRealtimeEvent
      );
    };
  }, [fetchAppointments, selectedDate]);

  // 2. Fetch Patient Options for Dropdown (Simple fetch -> Hook calls Repo directly)
  const [patientOptions, setPatientOptions] = useState([]);

useEffect(() => {
  async function loadPatients() {
    try {
      const options = await getPatientOptions();
      setPatientOptions(options);
    } catch (err) {
      setError(err.message);
    }
  }

  loadPatients();
}, []);

  // 3. Create Appointment (Complex logic -> Hook calls SERVICE)
  const addAppointment = async (payload) => {
    // The service handles conflict checking and default status assignment
    await appointmentService.createAppointment(payload);
    fetchAppointments(selectedDate);
  };

  // 4. Update Status (Complex logic -> Hook calls SERVICE)
  const updateStatus = async (appointmentId, newStatus) => {
    try {
      await appointmentService.changeStatus(appointmentId, newStatus);
      setAppointments((prev) =>
        prev.map((apt) =>
          apt.id === appointmentId ? { ...apt, status: newStatus } : apt,
        ),
      );
    } catch (err) {
      setError("Failed to update status.");
    }
  };

  const changeDate = (newDate) => setSelectedDate(newDate);

  return {
    selectedDate,
    formattedDate,
    appointments,
    patientOptions,
    loading,
    error,
    changeDate,
    updateStatus,
    addAppointment,
    refetch: () => fetchAppointments(selectedDate),
  };
}

// --- Pure UI Helper Functions (Kept local to the hook) ---
function formatDateString(dateString) {
  return new Date(dateString + "T00:00:00").toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function formatTimeString(timeString) {
  if (!timeString) return "";
  const [hours, minutes] = timeString.split(":");
  const h = parseInt(hours, 10);
  return `${h % 12 || 12}:${minutes} ${h >= 12 ? "PM" : "AM"}`;
}

function getPatientDisplayName(patient) {
  const firstName = patient?.firstName ?? patient?.first_name ?? "";
  const lastName = patient?.lastName ?? patient?.last_name ?? "";
  return [firstName, lastName].filter(Boolean).join(" ").trim();
}
