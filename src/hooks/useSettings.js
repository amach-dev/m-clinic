import { useCallback, useEffect, useRef, useState } from "react";

import { settingsService } from "../services/settingsService";
import { SETTINGS_KEYS } from "../constants/settingsKeys";
import {
  REALTIME_EVENT_NAME,
  REALTIME_EVENTS,
} from "../constants/realtimeEvents";

const DEFAULT_SETTINGS = {
  clinicName: "",
  clinicLogo: null,
  clinicPhone: "",
  clinicPhone2: "",
  clinicSlogan: "",
  doctorName: "",
  doctorSpecialty: "",
  clinicAddress: "",
  workingStart: "",
  workingEnd: "",
};

export default function useSettings() {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const successTimerRef = useRef(null);
  const errorTimerRef = useRef(null);

  const clearSuccessTimer = useCallback(() => {
    if (successTimerRef.current) {
      clearTimeout(successTimerRef.current);
      successTimerRef.current = null;
    }
  }, []);

  const clearErrorTimer = useCallback(() => {
    if (errorTimerRef.current) {
      clearTimeout(errorTimerRef.current);
      errorTimerRef.current = null;
    }
  }, []);

  const showSuccess = useCallback(() => {
    clearSuccessTimer();

    setSuccess(true);

    successTimerRef.current = setTimeout(() => {
      setSuccess(false);
      successTimerRef.current = null;
    }, 3000);
  }, [clearSuccessTimer]);

  const showError = useCallback(
    (message) => {
      clearErrorTimer();
      setError(message);

      errorTimerRef.current = setTimeout(() => {
        setError(null);
        errorTimerRef.current = null;
      }, 5000);
    },
    [clearErrorTimer],
  );

  const loadSettings = useCallback(async ({ silent = false } = {}) => {
    if (!silent) {
      setLoading(true);
    }

    clearErrorTimer();
    setError(null);

    try {
      const data = await settingsService.getAll();

      setSettings({
        clinicName: data[SETTINGS_KEYS.CLINIC_NAME] ?? "",
        clinicLogo: data[SETTINGS_KEYS.CLINIC_LOGO] || null,
        clinicPhone: data[SETTINGS_KEYS.CLINIC_PHONE] ?? "",
        clinicPhone2: data[SETTINGS_KEYS.CLINIC_PHONE2] ?? "",
        clinicSlogan: data[SETTINGS_KEYS.CLINIC_SLOGAN] ?? "",
        doctorName: data[SETTINGS_KEYS.DOCTOR_NAME] ?? "",
        doctorSpecialty:
          data[SETTINGS_KEYS.DOCTOR_SPECIALTY]
          ?? data.doctor_speciality
          ?? "",
        clinicAddress: data[SETTINGS_KEYS.CLINIC_ADDRESS] ?? "",
        workingStart: data[SETTINGS_KEYS.WORKING_START] ?? "",
        workingEnd: data[SETTINGS_KEYS.WORKING_END] ?? "",
      });
    } catch (err) {
      showError(err?.message || "Failed to load clinic settings");
    } finally {
      if (!silent) {
        setLoading(false);
      }
    }
  }, [clearErrorTimer, showError]);

  useEffect(() => {
    loadSettings();

    return () => {
      clearSuccessTimer();
      clearErrorTimer();
    };
  }, [loadSettings, clearSuccessTimer, clearErrorTimer]);

  useEffect(() => {
    const handleRealtimeEvent = (event) => {
      if (event.detail?.type !== REALTIME_EVENTS.SETTINGS_UPDATED) {
        return;
      }

      loadSettings({ silent: true });
    };

    window.addEventListener(REALTIME_EVENT_NAME, handleRealtimeEvent);

    return () => {
      window.removeEventListener(
        REALTIME_EVENT_NAME,
        handleRealtimeEvent,
      );
    };
  }, [loadSettings]);

  const updateSettings = useCallback(
    async (values) => {
      setSaving(true);
      clearErrorTimer();
      setError(null);
      setSuccess(false);
      clearSuccessTimer();

      try {
        await settingsService.updateMany([
          {
            key: SETTINGS_KEYS.CLINIC_NAME,
            value: values.clinicName ?? "",
          },
          {
            key: SETTINGS_KEYS.CLINIC_LOGO,
            value: values.clinicLogo ?? "",
          },
          {
            key: SETTINGS_KEYS.CLINIC_PHONE,
            value: values.clinicPhone ?? "",
          },
          {
            key: SETTINGS_KEYS.CLINIC_PHONE2,
            value: values.clinicPhone2 ?? "",
          },
          {
            key: SETTINGS_KEYS.CLINIC_SLOGAN,
            value: values.clinicSlogan ?? "",
          },
          {
            key: SETTINGS_KEYS.DOCTOR_NAME,
            value: values.doctorName ?? "",
          },
          {
            key: SETTINGS_KEYS.DOCTOR_SPECIALTY,
            value: values.doctorSpecialty ?? "",
          },
          {
            key: SETTINGS_KEYS.CLINIC_ADDRESS,
            value: values.clinicAddress ?? "",
          },
          {
            key: SETTINGS_KEYS.WORKING_START,
            value: values.workingStart ?? "",
          },
          {
            key: SETTINGS_KEYS.WORKING_END,
            value: values.workingEnd ?? "",
          },
        ]);

        setSettings((current) => ({
          ...current,
          ...values,
        }));

        showSuccess();
      } catch (err) {
        console.error("Failed to save clinic settings:", err);
        showError(err?.message || "Failed to save clinic settings");

        throw err;
      } finally {
        setSaving(false);
      }
    },
    [clearErrorTimer, clearSuccessTimer, showError, showSuccess],
  );

  const clearStatus = useCallback(() => {
    setError(null);
    setSuccess(false);
    clearSuccessTimer();
    clearErrorTimer();
  }, [clearErrorTimer, clearSuccessTimer]);

  return {
    settings,

    loading,
    saving,

    error,
    success,

    updateSettings,
    reload: loadSettings,
    clearStatus,
  };
}
