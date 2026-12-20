import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  REALTIME_EVENT_NAME,
  REALTIME_EVENTS,
} from "../constants/realtimeEvents";

import * as doctorService from "../services/doctorService";

function getErrorMessage(error, fallback) {
  const detail = error.response?.data?.detail;

  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) {
    return detail.map((item) => item.msg).join(", ");
  }

  return error.message || fallback;
}

export default function useDoctorProfile(doctorId) {
  const { t } = useTranslation("doctors");
  const requestSequence = useRef(0);

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionError, setActionError] = useState(null);
  const [saving, setSaving] = useState(false);

  const [showEditModal, setShowEditModal] = useState(false);
  const [showUserLinkModal, setShowUserLinkModal] = useState(false);
  const [showStatusDialog, setShowStatusDialog] = useState(false);

  const loadProfile = useCallback(
    async ({ silent = false } = {}) => {
      const requestId = ++requestSequence.current;

      if (!doctorId) {
        setProfile(null);
        setError(null);
        setLoading(false);
        return null;
      }

      if (!silent) setLoading(true);
      setError(null);

      try {
        const result = await doctorService.getDoctorProfile(doctorId);

        if (requestId === requestSequence.current) {
          setProfile(result);
        }

        return result;
      } catch (loadError) {
        if (requestId === requestSequence.current) {
          setError(getErrorMessage(loadError, t("profile.errors.load")));
        }

        return null;
      } finally {
        if (!silent && requestId === requestSequence.current) {
          setLoading(false);
        }
      }
    },
    [doctorId, t],
  );

  useEffect(() => {
    loadProfile();

    return () => {
      requestSequence.current += 1;
    };
  }, [loadProfile]);

  useEffect(() => {
    const relevantEvents = new Set([
      REALTIME_EVENTS.DOCTORS_UPDATED,
      REALTIME_EVENTS.DOCTOR_TIME_OFFS_UPDATED,
      REALTIME_EVENTS.APPOINTMENTS_CREATED,
      REALTIME_EVENTS.APPOINTMENTS_UPDATED,
      REALTIME_EVENTS.APPOINTMENTS_DELETED,
      REALTIME_EVENTS.VISITS_CREATED,
      REALTIME_EVENTS.VISITS_UPDATED,
      REALTIME_EVENTS.BILLINGS_CREATED,
      REALTIME_EVENTS.BILLINGS_UPDATED,
      REALTIME_EVENTS.BILLINGS_PAY,
    ]);
    const handleRealtimeEvent = (event) => {
      if (relevantEvents.has(event.detail?.type)) {
        loadProfile({ silent: true });
      }
    };
    window.addEventListener(REALTIME_EVENT_NAME, handleRealtimeEvent);
    return () => window.removeEventListener(REALTIME_EVENT_NAME, handleRealtimeEvent);
  }, [loadProfile]);

  const handleDoctorSubmit = useCallback(
    async (values) => {
      setSaving(true);
      setActionError(null);

      try {
        await doctorService.updateDoctor(doctorId, values);
        setShowEditModal(false);
        await loadProfile({ silent: true });
      } catch (updateError) {
        const message = getErrorMessage(updateError, t("errors.save"));
        setActionError(message);
        throw updateError;
      } finally {
        setSaving(false);
      }
    },
    [doctorId, loadProfile, t],
  );

  const handleUserLinkSubmit = useCallback(
    async (userId) => {
      setSaving(true);
      setActionError(null);

      try {
        await doctorService.setDoctorUser(doctorId, userId);
        setShowUserLinkModal(false);
        await loadProfile({ silent: true });
      } catch (linkError) {
        const message = getErrorMessage(linkError, t("errors.save"));
        setActionError(message);
        throw linkError;
      } finally {
        setSaving(false);
      }
    },
    [doctorId, loadProfile, t],
  );

  const handleStatusChange = useCallback(async () => {
    if (!profile?.doctor) return false;

    setSaving(true);
    setActionError(null);

    try {
      await doctorService.updateDoctorStatus(
        doctorId,
        !profile.doctor.isActive,
      );
      setShowStatusDialog(false);
      await loadProfile({ silent: true });
      return true;
    } catch (statusError) {
      setActionError(
        getErrorMessage(statusError, t("errors.updateStatus")),
      );
      return false;
    } finally {
      setSaving(false);
    }
  }, [doctorId, loadProfile, profile?.doctor, t]);

  return {
    profile,
    doctor: profile?.doctor ?? null,
    statistics: profile?.statistics ?? null,
    visits: profile?.visits ?? [],
    billings: profile?.billings ?? [],
    loading,
    error,
    actionError,
    saving,
    retry: loadProfile,
    handleDoctorSubmit,
    handleUserLinkSubmit,
    handleStatusChange,
    showEditModal,
    setShowEditModal,
    showUserLinkModal,
    setShowUserLinkModal,
    showStatusDialog,
    setShowStatusDialog,
  };
}
