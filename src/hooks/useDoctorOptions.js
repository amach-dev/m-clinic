import { useEffect, useState } from "react";
import { fetchDoctorOptions } from "../services/doctorService";

export default function useDoctorOptions(active, appointmentDate) {
  const [doctorOptions, setDoctorOptions] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(false);
  const [doctorOptionsError, setDoctorOptionsError] = useState(null);
  const [loadedAppointmentDate, setLoadedAppointmentDate] = useState(null);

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
  }, [active, appointmentDate]);

  return {
    doctorOptions,
    loadedAppointmentDate,
    loadingDoctors,
    doctorOptionsError,
  };
}
