import { useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";

import useDoctorProfile from "../hooks/useDoctorProfile";
import { useAuth } from "../context/AuthContext";
import { PERMISSIONS } from "../constants/permissions";
import {
  formatDate,
  formatDateTime,
  formatDateTimeForClinic,
} from "../utils/dateUtils";
import Can from "../components/auth/Can";
import ActionMenu from "../components/ui/ActionMenu";
import Alert from "../components/ui/Alert";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import ConfirmDialog from "../components/ui/ConfirmDialog";
import Skeleton from "../components/ui/Skeleton";
import Table from "../components/ui/Table";
import Tabs from "../components/ui/Tabs";
import DoctorModal from "../features/doctors/components/DoctorModal";
import DoctorUserLinkModal from "../features/doctors/components/DoctorUserLinkModal";
import styles from "./DoctorProfile.module.css";

function formatMoney(value) {
  const amount = Number(value ?? 0);
  const normalizedAmount = Number.isFinite(amount) ? amount : 0;

  // Keep amounts readable without locale-specific thousands separators.
  return `${normalizedAmount} D.A`;
}

export default function DoctorProfilePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation("doctors");
  const { can } = useAuth();

  const {
    doctor,
    statistics,
    visits,
    billings,
    loading,
    error,
    actionError,
    saving,
    retry,
    handleDoctorSubmit,
    handleUserLinkSubmit,
    handleStatusChange,
    showEditModal,
    setShowEditModal,
    showUserLinkModal,
    setShowUserLinkModal,
    showStatusDialog,
    setShowStatusDialog,
  } = useDoctorProfile(id);

  if (loading) {
    return (
      <div className={styles.container}>
        <Skeleton variant="heading" className="mb-4" style={{ width: "280px" }} />
        <Skeleton variant="text" className="mb-8" style={{ width: "190px" }} />
        <div className={styles.statsGrid}>
          {[...Array(4)].map((_, index) => (
            <Skeleton key={index} variant="card" />
          ))}
        </div>
        <Skeleton variant="card" className="mt-6" style={{ height: 300 }} />
      </div>
    );
  }

  if (error || !doctor) {
    return (
      <div className={`${styles.container} ${styles.stateContainer}`}>
        <Alert variant="danger" title={t("errors.title")}>
          {error || t("profile.errors.notFound")}
        </Alert>
        <div className={styles.errorActions}>
          <Button variant="secondary" onClick={() => navigate("/doctors")}>
            {t("profile.back")}
          </Button>
          {error && (
            <Button variant="primary" onClick={() => retry()}>
              {t("actions.retry")}
            </Button>
          )}
        </div>
      </div>
    );
  }

  const nextAppointment = statistics?.nextAppointment;
  const nextAppointmentTime = nextAppointment?.appointmentTime
    ? String(nextAppointment.appointmentTime).slice(0, 5)
    : null;
  const nextAppointmentLabel = nextAppointment
    ? [
        formatDate(nextAppointment.appointmentDate),
        nextAppointmentTime,
      ]
        .filter(Boolean)
        .join(" · ")
    : t("profile.stats.noNextAppointment");

  const visitColumns = [
    {
      key: "appointmentDate",
      label: t("profile.visits.date"),
      width: "20%",
      render: (value) => formatDate(value),
    },
    {
      key: "patientName",
      label: t("profile.patient"),
      width: "28%",
      render: (value) => (
        <span className={styles.cellText}>{value || "—"}</span>
      ),
    },
    {
      key: "diagnosis",
      label: t("profile.visits.diagnosis"),
      width: "52%",
      render: (value) => (
        <span className={styles.cellText}>{value || "—"}</span>
      ),
    },
  ];

  const billingColumns = [
    {
      key: "appointmentDate",
      label: t("profile.billings.date"),
      width: "20%",
      render: (value) => formatDate(value),
    },
    {
      key: "patientName",
      label: t("profile.patient"),
      width: "28%",
      render: (value) => (
        <span className={styles.cellText}>{value || "—"}</span>
      ),
    },
    {
      key: "amount",
      label: t("profile.billings.amount"),
      width: "22%",
      align: "right",
      render: (value) => (
        <span className={styles.money}>{formatMoney(value)}</span>
      ),
    },
    {
      key: "paidAt",
      label: t("profile.billings.paidAt"),
      width: "30%",
      render: (value) => formatDateTimeForClinic(value) || "—",
    },
  ];

  const tabs = [
    {
      id: "visits",
      label: t("profile.tabs.visits"),
      count: visits.length,
      content: (
        <Table
          columns={visitColumns}
          data={visits}
          emptyMessage={t("profile.visits.empty")}
          className={`${styles.dataTable} ${styles.visitsTable}`}
          onRowClick={(visit) => navigate(`/appointments/${visit.appointmentId}`)}
        />
      ),
    },
    {
      id: "billings",
      label: t("profile.tabs.billings"),
      count: billings.length,
      content: (
        <Table
          columns={billingColumns}
          data={billings}
          emptyMessage={t("profile.billings.empty")}
          className={`${styles.dataTable} ${styles.billingsTable}`}
        />
      ),
    },
  ];

  const doctorActions = [
    ...(can(PERMISSIONS.USERS.VIEW)
      ? [
          {
            label: t("actions.account"),
            icon: <AccountIcon />,
            onClick: () => setShowUserLinkModal(true),
          },
          { divider: true },
        ]
      : []),
    {
      label: t(doctor.isActive ? "actions.deactivate" : "actions.activate"),
      icon: doctor.isActive ? <PauseIcon /> : <CheckIcon />,
      danger: doctor.isActive,
      onClick: () => setShowStatusDialog(true),
    },
  ];

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.headerLeft}>
          <button
            type="button"
            className={styles.backBtn}
            onClick={() => navigate("/doctors")}
            aria-label={t("profile.back")}
          >
            <BackIcon />
          </button>

          <div className={styles.titleBlock}>
            <h1 className={styles.doctorName}>{doctor.fullName}</h1>
            <div className={styles.doctorMeta}>
              {doctor.specialization && (
                <span className={styles.metaItem}>{doctor.specialization}</span>
              )}
              {doctor.phone && (
                <span className={styles.metaItem}>
                  {t("fields.phone")}: {doctor.phone}
                </span>
              )}
              {doctor.licenseNumber && (
                <span className={styles.metaItem}>
                  {t("fields.licenseNumber")}: {doctor.licenseNumber}
                </span>
              )}
              {doctor.createdAt && (
                <span className={styles.metaItem}>
                  {t("profile.createdAt", {
                    date: formatDateTime(doctor.createdAt) || doctor.createdAt,
                  })}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className={styles.headerActions}>
          <div className={styles.statusGroup}>
            <Badge variant={doctor.isActive ? "success" : "default"}>
              {t(doctor.isActive ? "status.active" : "status.inactive")}
            </Badge>
            {doctor.isOnLeave && (
              <Badge variant="warning">{t("timeOff.onLeave")}</Badge>
            )}
          </div>
          <Can permission={PERMISSIONS.DOCTORS.DOCTORS_EDIT}>
            <div className={styles.actionButtons}>
              <Button onClick={() => setShowEditModal(true)}>
                {t("actions.edit")}
              </Button>
              <ActionMenu
                trigger={<MoreIcon />}
                ariaLabel={t("table.columns.actions")}
                items={doctorActions}
              />
            </div>
          </Can>
        </div>
      </header>

      {actionError && (
        <div className={styles.actionAlert}>
          <Alert variant="danger" title={t("errors.title")}>
            {actionError}
          </Alert>
        </div>
      )}

      <section className={styles.statsGrid} aria-label={t("profile.stats.appointments")}>
        <Card.Stat
          label={t("profile.stats.appointments")}
          value={
            <span className={styles.statValueText}>
              {statistics?.appointmentsCount ?? 0}
            </span>
          }
          icon={<CalendarIcon />}
        />
        <Card.Stat
          label={t("profile.stats.visits")}
          value={
            <span className={styles.statValueText}>
              {statistics?.visitsCount ?? 0}
            </span>
          }
          icon={<StethoscopeIcon />}
        />
        <Card.Stat
          label={t("profile.stats.balance")}
          value={
            <span className={styles.statValueText}>
              {formatMoney(statistics?.balance)}
            </span>
          }
          icon={<WalletIcon />}
        />
        <Card.Stat
          label={t("profile.stats.nextAppointment")}
          value={
            <span className={styles.nextAppointmentValue}>
              {nextAppointmentLabel}
            </span>
          }
          icon={<ClockIcon />}
        />
      </section>

      <Card className={styles.tabsCard}>
        <Tabs tabs={tabs} defaultTab="visits" />
      </Card>

      <DoctorModal
        open={showEditModal}
        doctor={doctor}
        onClose={() => setShowEditModal(false)}
        onSubmit={handleDoctorSubmit}
        isSubmitting={saving}
      />

      <DoctorUserLinkModal
        open={showUserLinkModal}
        doctor={doctor}
        onClose={() => setShowUserLinkModal(false)}
        onSubmit={handleUserLinkSubmit}
        isSubmitting={saving}
      />

      <ConfirmDialog
        open={showStatusDialog}
        onClose={() => setShowStatusDialog(false)}
        onConfirm={handleStatusChange}
        title={t(
          doctor.isActive
            ? "statusDialog.deactivateTitle"
            : "statusDialog.activateTitle",
        )}
        description={t(
          doctor.isActive
            ? "statusDialog.deactivateDescription"
            : "statusDialog.activateDescription",
          { name: doctor.fullName },
        )}
        confirmText={t(
          doctor.isActive ? "actions.deactivate" : "actions.activate",
        )}
        cancelText={t("actions.cancel")}
        loading={saving}
      />
    </div>
  );
}

function BackIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M19 12H5M12 19l-7-7 7-7" />
    </svg>
  );
}

function MoreIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <circle cx="12" cy="5" r="2" />
      <circle cx="12" cy="12" r="2" />
      <circle cx="12" cy="19" r="2" />
    </svg>
  );
}

function AccountIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="8" r="4" />
      <path d="M5 21a7 7 0 0 1 14 0" />
    </svg>
  );
}

function PauseIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="4" y="4" width="16" height="16" rx="3" />
      <path d="M10 9v6M14 9v6" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m5 12 4 4L19 6" />
    </svg>
  );
}

function CalendarIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <path d="M16 2v4M8 2v4M3 10h18" />
    </svg>
  );
}

function StethoscopeIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 3v5a6 6 0 0 0 12 0V3M4 3h4M16 3h4M12 14v2a4 4 0 0 0 8 0v-1" />
      <circle cx="20" cy="13" r="1.5" />
    </svg>
  );
}

function WalletIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 6.5A2.5 2.5 0 0 1 6.5 4H20v16H6a3 3 0 0 1-3-3V7a.5.5 0 0 1 .5-.5Z" />
      <path d="M3 8h17M16 14h4" />
      <circle cx="16" cy="14" r=".7" fill="currentColor" />
    </svg>
  );
}

function ClockIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}
