import { useCallback, useEffect, useState, useRef } from "react";
import * as appointmentService from "../services/appointmentService";
import * as billingService from "../services/billingService";
import {
  REALTIME_EVENT_NAME,
  REALTIME_EVENTS,
} from "../constants/realtimeEvents";

export default function useAppointmentDetails(appointmentId) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [showStatusMenu, setShowStatusMenu] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [showVisitModal, setShowVisitModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);

  const statusRef = useRef(null);
  const moreRef = useRef(null);

  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [updating, setUpdating] = useState(false);

  const fetchDetails = useCallback(
    async (showLoading = true) => {
      if (!appointmentId) {
        setData(null);
        setError("Appointment ID is required.");
        setNotFound(false);
        setLoading(false);
        return;
      }

      try {
        if (showLoading) {
          setLoading(true);
        }

        setError(null);
        setNotFound(false);

        const result =
          await appointmentService.getAppointmentDetails(appointmentId);

        setData(result);
      } catch (err) {
        console.error("Error fetching appointment details:", err);

        const message = err?.message || "Failed to load appointment details.";
        setError(message);
        setNotFound(message === "Appointment not found.");
        setData(null);
      } finally {
        if (showLoading) {
          setLoading(false);
        }
      }
    },
    [appointmentId],
  );

  useEffect(() => {
    function handleClickOutside(event) {
      if (statusRef.current && !statusRef.current.contains(event.target)) {
        setShowStatusMenu(false);
      }

      if (moreRef.current && !moreRef.current.contains(event.target)) {
        setShowMoreMenu(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    fetchDetails(true);
  }, [fetchDetails]);

  useEffect(() => {
    const handleRealtimeEvent = (event) => {
      if (
        ![
          REALTIME_EVENTS.APPOINTMENTS_UPDATED,
          REALTIME_EVENTS.APPOINTMENTS_DELETED,
          REALTIME_EVENTS.DOCTORS_UPDATED,
          REALTIME_EVENTS.PATIENTS_UPDATED,
          REALTIME_EVENTS.VISITS_CREATED,
          REALTIME_EVENTS.PRESCRIPTIONS_CREATED,
          REALTIME_EVENTS.LAB_ORDERS_CREATED,
          REALTIME_EVENTS.BILLINGS_CREATED,
          REALTIME_EVENTS.BILLINGS_UPDATED,
          REALTIME_EVENTS.BILLINGS_PAY,
        ].includes(
          event.detail?.type,
        )
      ) {
        return;
      }

      fetchDetails(false);
    };

    window.addEventListener(REALTIME_EVENT_NAME, handleRealtimeEvent);

    return () => {
      window.removeEventListener(
        REALTIME_EVENT_NAME,
        handleRealtimeEvent,
      );
    };
  }, [fetchDetails]);

  const updateStatus = async (appointment, newStatus) => {
    if (!appointment) return;

    if (newStatus === appointment.status) {
      setShowStatusMenu(false);
      return;
    }

    try {
      await appointmentService.changeStatus(appointment.id, newStatus);

      setShowStatusMenu(false);
      setShowMoreMenu(false);

      await fetchDetails();
    } catch (err) {
      console.error("Failed to update appointment status:", err);

      const message = err?.message || "Failed to update appointment status.";
      setError(message);
      setNotFound(message === "Appointment not found.");
    }
  };

  const updateAppointment = async (data) => {
    if (!appointmentId) return false;

    setUpdating(true);

    try {
      await appointmentService.updateAppointment(appointmentId, data);

      await fetchDetails();

      return true;
    } catch (err) {
      console.error("Failed to update appointment:", err);

      const message = err?.message || "Failed to update appointment.";
      setError(message);
      setNotFound(message === "Appointment not found.");

      throw err;
    } finally {
      setUpdating(false);
    }
  };

  // ---------------------------------------------------------
  // Mark Bill as Paid
  // ---------------------------------------------------------

  const markBillAsPaid = useCallback(
    async (billId) => {
      try {
        await billingService.processPayment(billId);
        await fetchDetails();
      } catch (err) {
        console.error("Failed to mark bill as paid:", err);

        setError(err.message || "Failed to process payment.");
      }
    },
    [fetchDetails],
  );
  const handleDelete = async () => {
    if (!appointmentId) return;

    setDeleting(true);

    try {
      await appointmentService.removeAppointment(appointmentId);
      console.log("Appointment Deleted ", appointmentId);
      return true;
    } catch (err) {
      console.error("Delete Appointment failed:", err);

      const message = err?.message || "Failed to delete appointment.";
      setError(message);
      setNotFound(message === "Appointment not found.");

      return false;
    } finally {
      setDeleting(false);
      setShowDeleteDialog(false);
    }
  };

  return {
    data,

    updateStatus,

    markBillAsPaid,
    updateAppointment,
    updating,

    handleDelete,
    deleting,

    showVisitModal,
    setShowVisitModal,

    showMoreMenu,
    setShowMoreMenu,

    showEditModal,
    setShowEditModal,

    showStatusMenu,
    setShowStatusMenu,

    showDeleteDialog,
    setShowDeleteDialog,

    statusRef,
    moreRef,

    loading,
    error,
    notFound,
    refetch: () => fetchDetails(false),
  };
}
