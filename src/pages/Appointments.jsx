import { useTranslation } from "react-i18next";
import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getClinicDateOnly } from "../utils/dateUtils";

import useAppointments from "../hooks/useAppointments";
import Alert from "../components/ui/Alert";
import Button from "../components/ui/Button";
import EmptyState from "../components/ui/EmptyState";
import Skeleton from "../components/ui/Skeleton";
import Can from "../components/auth/Can";
import { PERMISSIONS } from "../constants/permissions";

import AddAppointmentModal from "../features/appointments/components/AddAppointmentModal";
import CreateVisitModal from "../features/visits/components/CreateVisitModal";
import AppointmentRow from "../features/appointments/components/AppointmentRow";

import styles from "./Appointments.module.css";

export default function AppointmentsPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const { t } = useTranslation("appointments");
  const { can } = useAuth();
  const canCreateAppointments = can(PERMISSIONS.APPOINTMENTS.CREATE);

  // Modal States
  const [showAddModal, setShowAddModal] = useState(false);
  const [isCreatingAppt, setIsCreatingAppt] = useState(false);
  const [
    visitModalAppointmentId,
    setVisitModalAppointmentId,
  ] = useState(null);

  const {
    selectedDate,
    appointments,
    loading,
    error,
    changeDate,
    addAppointment,
    refetch,
  } = useAppointments();

  // Deep linking support
  useEffect(() => {
    const params = new URLSearchParams(
      location.search,
    );

    if (canCreateAppointments &&
      params.get("modal") ===
      "appointment"
    ) {
      setShowAddModal(true);
    }
  }, [location.search, canCreateAppointments]);

  // --- Date Navigation Helpers ---
  const toLocalDate = (dateString) => {
    const [year, month, day] =
      dateString.split("-").map(Number);

    return new Date(
      year,
      month - 1,
      day,
    );
  };

  const formatDateKey = (date) => {
    const year = date.getFullYear();
    const month = String(
      date.getMonth() + 1,
    ).padStart(2, "0");
    const day = String(
      date.getDate(),
    ).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  const goToPrevDay = () => {
    const prev = toLocalDate(
      selectedDate,
    );

    prev.setDate(
      prev.getDate() - 1,
    );

    changeDate(formatDateKey(prev));
  };

  const goToNextDay = () => {
    const next = toLocalDate(
      selectedDate,
    );

    next.setDate(
      next.getDate() + 1,
    );

    changeDate(formatDateKey(next));
  };

  const goToToday = () => {
    changeDate(getClinicDateOnly());
  };

  const isToday =
    selectedDate === getClinicDateOnly();

  // --- Action Handlers ---
  const handleAddAppointment = async (
    data,
  ) => {
    setIsCreatingAppt(true);

    try {
      await addAppointment(data);
    } catch (err) {
      throw err;
    } finally {
      setIsCreatingAppt(false);
    }
  };

  return (
    <div className="stagger">
      {/* Page Header */}
      <div className="page-header">
        <div>
          <h1 className="page-header__title">
            {t("title")}
          </h1>

          <p className="page-header__subtitle">
            {t("totalRecords", {
              count: appointments.length,
            })}
          </p>
        </div>

        <Can permission={PERMISSIONS.APPOINTMENTS.CREATE}>
          <Button
            variant="primary"
            leftIcon={<PlusIcon />}
            onClick={() =>
              setShowAddModal(true)
            }
          >
            {t("actions.newAppointment")}
          </Button>
        </Can>
      </div>

      {/* Error Banner */}
      {error && (
        <div className="mb-4">
          <Alert
            variant="danger"
            title={t("errors.database")}
            dismissible
            onDismiss={() => {}}
          >
            {error}
          </Alert>
        </div>
      )}

      {/* Date Navigation Toolbar */}
      <div className={styles.dateNav}>
        <div className={styles.dateBtnGroup}>
          <button
            type="button"
            className={styles.dateBtn}
            onClick={goToPrevDay}
            aria-label={t(
              "dateNavigation.previousDay",
            )}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>

          <button
            type="button"
            className={`${styles.dateBtn} ${
              isToday
                ? styles.dateBtnActive
                : ""
            }`}
            onClick={goToToday}
            aria-label={t(
              "dateNavigation.today",
            )}
          >
            {t("dateNavigation.today")}
          </button>

          <button
            type="button"
            className={styles.dateBtn}
            onClick={goToNextDay}
            aria-label={t(
              "dateNavigation.nextDay",
            )}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M9 18l6-6-6-6" />
            </svg>
          </button>
        </div>

        <input
          type="date"
          className={styles.dateInput}
          value={selectedDate}
          onChange={(e) =>
            changeDate(e.target.value)
          }
          aria-label={t(
            "dateNavigation.selectDate",
          )}
        />
      </div>

      {/* Appointment List / Timeline */}
      <div className={styles.timeline}>
        {loading ? (
          Array.from({
            length: 4,
          }).map((_, i) => (
            <div
              key={i}
              className={styles.card}
            >
              <Skeleton
                variant="heading"
                style={{ width: "60px" }}
              />

              <div style={{ flex: 1 }}>
                <Skeleton
                  variant="text"
                  style={{
                    width: "40%",
                    marginBottom: 8,
                  }}
                />

                <Skeleton
                  variant="text"
                  style={{
                    width: "20%",
                  }}
                />
              </div>
            </div>
          ))
        ) : appointments.length === 0 ? (
          <EmptyState
            icon={<CalendarIcon />}
            title={t("empty.title")}
            description={t(
              "empty.description",
            )}
            action={
              <Can permission={PERMISSIONS.APPOINTMENTS.CREATE}>
                <Button
                  variant="secondary"
                  onClick={() =>
                    setShowAddModal(true)
                  }
                >
                  {t("empty.scheduleNow")}
                </Button>
              </Can>
            }
          />
        ) : (
          appointments.map((apt) => (
            <AppointmentRow
              key={apt.id}
              appointment={apt}
              onClick={() =>
                navigate(
                  `/appointments/${apt.id}`,
                )
              }
            />
          ))
        )}
      </div>

      {/* Add Appointment Modal */}
      <AddAppointmentModal
        open={showAddModal && canCreateAppointments}
        onClose={() => {
          setShowAddModal(false);
          navigate("/appointments");
        }}
        onSubmit={handleAddAppointment}
        isSubmitting={isCreatingAppt}
        defaultDate={selectedDate}
      />

      {/* Create Visit Modal */}
      <CreateVisitModal
        open={!!visitModalAppointmentId}
        onClose={() =>
          setVisitModalAppointmentId(null)
        }
        appointmentId={
          visitModalAppointmentId
        }
        onSuccess={() => {
          setVisitModalAppointmentId(null);
          refetch();
        }}
      />
    </div>
  );
}

// --- Inline SVGs ---

function PlusIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <line
        x1="12"
        y1="5"
        x2="12"
        y2="19"
      />

      <line
        x1="5"
        y1="12"
        x2="19"
        y2="12"
      />
    </svg>
  );
}

function CalendarIcon() {
  return (
    <svg
      width="64"
      height="64"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect
        x="3"
        y="4"
        width="18"
        height="18"
        rx="2"
        ry="2"
      />

      <line
        x1="16"
        y1="2"
        x2="16"
        y2="6"
      />

      <line
        x1="8"
        y1="2"
        x2="8"
        y2="6"
      />

      <line
        x1="3"
        y1="10"
        x2="21"
        y2="10"
      />
    </svg>
  );
}