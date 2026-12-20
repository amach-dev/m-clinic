import { useEffect, useState } from "react";
import { fetchDoctorOptions } from "../services/doctorService";
import {
  REALTIME_EVENT_NAME,
  REALTIME_EVENTS,
} from "../constants/realtimeEvents";

export default function useDoctorOptions(active, appointmentDate) {
  const [refreshVersion, setRefreshVersion] = useState(0);
  const [doctorOptions, setDoctorOptions] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(false);
  const [doctorOptionsError, setDoctorOptionsError] = useState(null);
  const [loadedAppointmentDate, setLoadedAppointmentDate] = useState(null);

  useEffect(() => {
    if (!active) return undefined;

    const relevantEvents = new Set([
      REALTIME_EVENTS.DOCTORS_UPDATED,
      REALTIME_EVENTS.DOCTOR_TIME_OFFS_UPDATED,
    ]);
    const handleRealtimeEvent = (event) => {
      if (relevantEvents.has(event.detail?.type)) {
        setRefreshVersion((current) => current + 1);
      }
    };

    window.addEventListener(REALTIME_EVENT_NAME, handleRealtimeEvent);
    return () => {
      window.removeEventListener(REALTIME_EVENT_NAME, handleRealtimeEvent);
    };
  }, [active]);

  useEffect(() => {
    if (!active || !appointmentDate) {
      setDoctorOptions([]);
      setLoadingDoctors(false);
      setDoctorOptionsError(null);
      setLoadedAppointmentDate(null);
      return undefined;
    }

    let isCurrent = true;
    setLoadingDoctors(true);
    setDoctorOptions([]);
    setDoctorOptionsError(null);
    setLoadedAppointmentDate(null);

    fetchDoctorOptions({ appointmentDate, limit: 100 })
      .then((options) => {
        if (isCurrent) {
          setDoctorOptions(options);
          setLoadedAppointmentDate(appointmentDate);
        }
      })
      .catch((error) => {
        if (isCurrent) {
          const detail = error.response?.data?.detail;
          setDoctorOptionsError(
            typeof detail === "string"
              ? detail
              : Array.isArray(detail)
                ? detail.map((item) => item.msg).join(", ")
                : error.message,
          );
        }
      })
      .finally(() => {
        if (isCurrent) {
          setLoadingDoctors(false);
        }
      });

    return () => {
      isCurrent = false;
    };
  }, [active, appointmentDate, refreshVersion]);

  return {
    doctorOptions,
    loadedAppointmentDate,
    loadingDoctors,
    doctorOptionsError,
  };
}
