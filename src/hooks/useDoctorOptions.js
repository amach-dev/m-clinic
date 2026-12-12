import { useEffect, useState } from "react";
import { fetchDoctorOptions } from "../services/doctorService";

export default function useDoctorOptions(active) {
  const [doctorOptions, setDoctorOptions] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(false);
  const [doctorOptionsError, setDoctorOptionsError] = useState(null);

  useEffect(() => {
    if (!active) return undefined;

    let isCurrent = true;
    setLoadingDoctors(true);
    setDoctorOptionsError(null);

    fetchDoctorOptions()
      .then((options) => {
        if (isCurrent) {
          setDoctorOptions(options);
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
  }, [active]);

  return {
    doctorOptions,
    loadingDoctors,
    doctorOptionsError,
  };
}
