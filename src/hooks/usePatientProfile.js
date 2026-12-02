import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import * as patientService from "../services/patientService";
import * as billingService from "../services/billingService";
import {
  REALTIME_EVENT_NAME,
  REALTIME_EVENTS,
} from "../constants/realtimeEvents";

export default function usePatientProfile(patientId) {

  const navigate = useNavigate();

  const [patient, setPatient] = useState(null);
  const [stats, setStats] = useState(null);
  const [visits, setVisits] = useState([]);
  const [billing, setBilling] = useState([]);
  const [isUpdating, setIsUpdating] = useState(false);
  

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const moreRef = useRef(null);

  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);

  const [deleting, setDeleting] = useState(false);

  // ---------------------------------------------------------
  // Close More Menu on Outside Click
  // ---------------------------------------------------------

  useEffect(() => {
    function handleClickOutside(event) {
      if (
        moreRef.current &&
        !moreRef.current.contains(event.target)
      ) {
        setShowMoreMenu(false);
      }
    }

    document.addEventListener(
      "mousedown",
      handleClickOutside
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleClickOutside
      );
    };
  }, []);

  // ---------------------------------------------------------
  // Load Profile
  // ---------------------------------------------------------

  const loadProfile = useCallback(async (showLoading = true) => {
    if (!patientId) {
      setPatient(null);
      setStats(null);
      setVisits([]);
      setBilling([]);
      setLoading(false);
      return;
    }

    if (showLoading) {
      setLoading(true);
    }

    setError(null);

    try {
      const result =
        await patientService.fetchProfileData(patientId);

      setPatient(result.patient);
      setStats(result.stats);
      setVisits(result.visits);
      setBilling(result.billing);
    } catch (err) {
      console.error("Profile fetch error:", err);
      setError(err.message || "Failed to load patient profile.");
    } finally {
      if (showLoading) {
        setLoading(false);
      }
    }
  }, [patientId]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  useEffect(() => {
    const handleRealtimeEvent = (event) => {
      if (
        ![
          REALTIME_EVENTS.PATIENTS_UPDATED,
          REALTIME_EVENTS.PATIENTS_DELETED,
          REALTIME_EVENTS.APPOINTMENTS_CREATED,
          REALTIME_EVENTS.APPOINTMENTS_UPDATED,
          REALTIME_EVENTS.APPOINTMENTS_DELETED,
          REALTIME_EVENTS.BILLINGS_CREATED,
          REALTIME_EVENTS.BILLINGS_UPDATED,
          REALTIME_EVENTS.BILLINGS_PAY,
          REALTIME_EVENTS.VISITS_CREATED,
        ].includes(
          event.detail?.type,
        )
      ) {
        return;
      }

      loadProfile(false);
    };

    window.addEventListener(REALTIME_EVENT_NAME, handleRealtimeEvent);

    return () => {
      window.removeEventListener(
        REALTIME_EVENT_NAME,
        handleRealtimeEvent,
      );
    };
  }, [loadProfile]);

const handleDelete = async () => {
  if (!patientId) return;

  setDeleting(true);

  try {
    await patientService.removePatient(patientId);
    return true;
  } catch (err) {
    console.error("Delete Patient failed:", err);

    setError(
      err.message || "Failed to delete patient."
    );

    return false;
  } finally {
    setDeleting(false);
    setShowDeleteDialog(false);
  }
};

async function updatePatient(data) {
    if (!patientId) {
      throw new Error("Patient ID is required.");
    }

    setIsUpdating(true);

    try {
      const updatedPatient =
        await patientService.updatePatient(patientId, data);

      setPatient((prev) => ({
        ...prev,
        ...updatedPatient,
      }));

      return updatedPatient;
    } catch (err) {
      console.error("Update patient error:", err);
      throw err;
    } finally {
      setIsUpdating(false);
    }
  }

  // ---------------------------------------------------------
  // Mark Bill as Paid
  // ---------------------------------------------------------

  const markBillAsPaid = useCallback(async (billId) => {
    try {
      await billingService.processPayment(billId);

      // Optimistic billing update
      setBilling((prevBills) =>
        prevBills.map((bill) =>
          bill.id === billId
            ? { ...bill, status: "Paid" }
            : bill
        )
      );

      // Refresh stats because outstanding balance changed
      const result =
        await patientService.fetchProfileData(patientId);

      setStats(result.stats);
    } catch (err) {
      console.error(
        "Failed to mark bill as paid:",
        err
      );

      setError(
        err.message || "Failed to process payment."
      );
    }
  }, [patientId]);

return {
  patient,
  stats,
  visits,
  billing,

  loading,
  error,

  markBillAsPaid,

  updatePatient,
  isUpdating,

  handleDelete,
  deleting,

  refetch: loadProfile,

  moreRef,
  showMoreMenu,
  setShowMoreMenu,

  showDeleteDialog,
  setShowDeleteDialog,
  showEditModal,
  setShowEditModal,
};
}