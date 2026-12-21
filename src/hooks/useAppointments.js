import { useState, useEffect, useCallback, useRef } from "react";
import * as appointmentService from "../services/appointmentService";
import {
  REALTIME_EVENT_NAME,
  REALTIME_EVENTS,
} from "../constants/realtimeEvents";
import {
  formatDateString,
  formatTimeString,
  getClinicDateOnly,
} from "../utils/dateUtils";

export default function useAppointments() {
  const today = getClinicDateOnly();
  const requestSequenceRef = useRef(0);

  const [selectedDate, setSelectedDate] = useState(today);
  const [formattedDate, setFormattedDate] = useState("");
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // 1. Fetch Appointments (Simple fetch -> Hook calls Repo directly)
  const fetchAppointments = useCallback(async (date) => {
    const requestId = ++requestSequenceRef.current;

    try {
      setError(null);
      const rows = await appointmentService.fetchAppointmentsByDate(date);

      if (requestId !== requestSequenceRef.current) return;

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
        rows.length > 0 ? formatDateString(rows[0].appointment_date) : "",
      );
    } catch (err) {
      if (requestId === requestSequenceRef.current) {
        setError(err.message);
      }
    } finally {
      if (requestId === requestSequenceRef.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    setLoading(true);
    setAppointments([]);
    setFormattedDate("");
    fetchAppointments(selectedDate);
  }, [selectedDate, fetchAppointments]);

  useEffect(() => {
    const appointmentEventTypes = new Set([
      REALTIME_EVENTS.APPOINTMENTS_CREATED,
      REALTIME_EVENTS.APPOINTMENTS_UPDATED,
      REALTIME_EVENTS.APPOINTMENTS_DELETED,
      REALTIME_EVENTS.DOCTORS_UPDATED,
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

  const changeDate = (newDate) => {
    if (newDate === selectedDate) return;

    // Invalidate any request for the previously selected date immediately.
    requestSequenceRef.current += 1;
    setAppointments([]);
    setFormattedDate("");
    setSelectedDate(newDate);
  };

  return {
    selectedDate,
    formattedDate,
    appointments,
    loading,
    error,
    changeDate,
    updateStatus,
    addAppointment,
    refetch: () => fetchAppointments(selectedDate),
  };
}

function getPatientDisplayName(patient) {
  const firstName = patient?.firstName ?? patient?.first_name ?? "";
  const lastName = patient?.lastName ?? patient?.last_name ?? "";
  return [firstName, lastName].filter(Boolean).join(" ").trim();
}
