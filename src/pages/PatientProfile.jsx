import { useTranslation } from "react-i18next";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

import usePatientProfile from "../hooks/usePatientProfile";
import ConfirmDialog from "../components/ui/ConfirmDialog";
import Button from "../components/ui/Button";
import Badge from "../components/ui/Badge";
import Card from "../components/ui/Card";
import Tabs from "../components/ui/Tabs";
import Table from "../components/ui/Table";
import Skeleton from "../components/ui/Skeleton";
import Alert from "../components/ui/Alert";

import Can from "../components/auth/Can";
import { PERMISSIONS } from "../constants/permissions";
import EditPatientModal from "../features/patients/components/EditPatientModal";
import styles from "./PatientProfile.module.css";

export default function PatientProfilePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { can } = useAuth();

  const canViewAppointments = can(PERMISSIONS.APPOINTMENTS.VIEW);
  const canViewBilling = can(PERMISSIONS.BILLING.VIEW);

  const { t, i18n } = useTranslation("patients");

  const {
    patient,
    updatePatient,
    isUpdating,
    handleDelete,
    deleting,
    showDeleteDialog,
    setShowDeleteDialog,
    stats,
    visits,
    billing,
    loading,
    error,
    refreshError,
    moreRef,
    showMoreMenu,
    setShowMoreMenu,
    markBillAsPaid,
    showEditModal,
    setShowEditModal,
  } = usePatientProfile(id);

  function getPatientAge(patientData) {
    if (!patientData?.age) {
      return "";
    }

    const value = patientData.age.value;
    const unit = patientData.age.unit;

    if (unit === "year") {
      return t("age.year", { count: value });
    }

    if (unit === "month") {
      return t("age.month", { count: value });
    }

    return t("age.day", { count: value });
  }

  function getGenderLabel(gender) {
    if (!gender) {
      return "";
    }

    const genderKey =
      gender === "Male"
        ? "modal.form.gender.options.male"
        : gender === "Female"
          ? "modal.form.gender.options.female"
          : null;

    return genderKey ? t(genderKey) : gender;
  }

  function getBillingStatusLabel(status) {
    if (status === "Paid") {
      return t("billing.status.paid");
    }

    if (status === "Unpaid") {
      return t("billing.status.unpaid");
    }

    return status;
  }

  function formatDate(value) {
    if (!value) {
      return "";
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return value;
    }

    return new Intl.DateTimeFormat(i18n.language, {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(date);
  }

  function formatDateTime(value) {
    if (!value) {
      return "";
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return value;
    }

    return new Intl.DateTimeFormat(i18n.language, {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  }

  // --- Loading State ---
  if (loading) {
    return (
      <div className={styles.container}>
        <Skeleton
          variant="heading"
          className="mb-4"
          style={{ width: "300px" }}
        />

        <Skeleton variant="text" className="mb-8" style={{ width: "150px" }} />

        <div className={styles.statsGrid}>
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} variant="card" />
          ))}
        </div>

        <Skeleton variant="card" className="mt-6" style={{ height: 300 }} />
      </div>
    );
  }

  // --- Error / Not Found State ---
  if (error || !patient) {
    return (
      <div className={styles.container}>
        <Alert variant="danger" title={t("errors.loadPatient")}>
          {error || t("errors.patientNotFound")}
        </Alert>

        <Button
          variant="secondary"
          className="mt-4"
          onClick={() => navigate(-1)}
        >
          {t("actions.goBack")}
        </Button>
      </div>
    );
  }

  // --- Tab Definitions ---
  const tabs = [
    {
      id: "history",

      label: t("tabs.history.title"),

      count: stats.totalVisits,

      content: (
        <Table
          columns={[
            {
              key: "appointmentDate",
              label: t("tabs.history.columns.date"),

              render: (val) => (
                <span className="font-mono text-xs">{formatDate(val)}</span>
              ),
            },

            {
              key: "doctorName",
              label: t("tabs.history.columns.doctor"),
              render: (val) => val || "—",
            },

            {
              key: "reason",
              label: t("tabs.history.columns.reason"),
            },

            {
              key: "diagnosis",
              label: t("tabs.history.columns.diagnosis"),

              render: (val) =>
                val ? (
                  <span className="font-medium text-primary">{val}</span>
                ) : (
                  <span className="text-muted text-sm">
                    {t("tabs.history.noDiagnosis")}
                  </span>
                ),
            },
          ]}
          onRowClick={
            canViewAppointments
              ? (row) => navigate(`/appointments/${row.appointmentId}`)
              : undefined
          }
          data={visits}
          emptyMessage={t("tabs.history.empty")}
        />
      ),
    },

    {
      id: "billing",

      label: t("tabs.billing.title"),

      count: billing.length,

      content: (
        <Table
          columns={[
            {
              key: "appointmentDate",
              label: t("tabs.billing.columns.date"),

              render: (val) => (
                <span className="font-mono text-xs">{formatDate(val)}</span>
              ),
            },

            {
              key: "doctorName",
              label: t("tabs.billing.columns.doctor"),
              render: (val) => val || "—",
            },

            {
              key: "reason",
              label: t("tabs.billing.columns.reason"),
            },

            {
              key: "amount",
              label: t("tabs.billing.columns.amount"),

              align: "right",

              render: (val) => (
                <span className="font-semibold tabular-nums">{val} D.A</span>
              ),
            },

            {
              key: "paidAt",
              label: t("tabs.billing.columns.paidAt"),
              render: (val) =>
                val ? (
                  <span className="font-mono text-xs">
                    {formatDateTime(val)}
                  </span>
                ) : (
                  <span className="text-muted text-sm">—</span>
                ),
            },

            {
              key: "status",

              label: t("tabs.billing.columns.status"),

              align: "center",

              render: (val, row) =>
                val === "Unpaid" ? (
                  <Can permission={PERMISSIONS.BILLING.PAY}>
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => markBillAsPaid(row.id)}
                    >
                      {t("tabs.billing.actions.markPaid")}
                    </Button>
                  </Can>
                ) : (
                  <Badge variant="success">{getBillingStatusLabel(val)}</Badge>
                ),
            },
          ]}
          data={billing}
          emptyMessage={t("tabs.billing.empty")}
        />
      ),
    },
  ];

  const visibleTabs = canViewBilling
    ? tabs
    : tabs.filter((tab) => tab.id !== "billing");

  const visibleStatsCount =
    1 + (canViewAppointments ? 2 : 0) + (canViewBilling ? 1 : 0);

  return (
    <div className={styles.container}>
      {/* Header */}
      <header className={styles.header}>
        <div className={styles.headerLeft}>
          <button
            type="button"
            className={styles.backBtn}
            onClick={() => navigate(-1)}
            aria-label={t("actions.goBack")}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
          </button>

          <div className={styles.titleBlock}>
            <h1 className={styles.patientName}>
              {patient.firstName} {patient.lastName}
            </h1>

            <div className={styles.patientMeta}>
              {patient.gender && <span>{getGenderLabel(patient.gender)}</span>}

              {patient.age && <span>• {getPatientAge(patient)}</span>}

              {patient.birthDate && (
                <span>
                  •{" "}
                  {t("patientMeta.birthDate", {
                    date: formatDate(patient.birthDate),
                  })}
                </span>
              )}

              {patient.phone && <span>• {patient.phone}</span>}
            </div>
          </div>
        </div>

        {/* Header Actions */}
        <div className={styles.headerActions}>
          <Can permission={PERMISSIONS.PATIENTS.EDIT}>
            <Button
              onClick={() => setShowEditModal(true)}
              leftIcon={<EditIcon />}
            >
              {t("actions.editPatient")}
            </Button>
          </Can>

          {stats?.totalAppointments === 0 && (
            <Can permission={PERMISSIONS.PATIENTS.DELETE}>
              <div className={styles.moreWrapper} ref={moreRef}>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => {
                    setShowMoreMenu((prev) => !prev);
                  }}
                  aria-label={t("actions.morePatientActions")}
                  aria-expanded={showMoreMenu}
                  aria-haspopup="menu"
                >
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <circle cx="12" cy="5" r="2" />
                    <circle cx="12" cy="12" r="2" />
                    <circle cx="12" cy="19" r="2" />
                  </svg>
                </Button>

                {showMoreMenu && (
                  <div className={styles.dropdownMenu} role="menu">
                    <button
                      type="button"
                      className={styles.dropdownItemDestructive}
                      role="menuitem"
                      onClick={() => {
                        setShowMoreMenu(false);
                        setShowDeleteDialog(true);
                      }}
                    >
                      {t("actions.deletePatient")}
                    </button>
                  </div>
                )}
              </div>
            </Can>
          )}
        </div>
      </header>

      {refreshError && (
        <div className="mb-4">
          <Alert
            variant="warning"
            title={t("errors.noticeTitle")}
          >
            {refreshError}
          </Alert>
        </div>
      )}

      {/* Stats Grid */}
      <div
        className={styles.statsGrid}
        style={{
          gridTemplateColumns: `repeat(${visibleStatsCount}, minmax(0, 1fr))`,
        }}
      >
        {canViewAppointments && (
          <Card.Stat
            label={t("stats.totalAppointments")}
            value={stats?.totalAppointments ?? 0}
            icon={<CalendarIcon />}
          />
        )}

        <Card.Stat
          label={t("stats.totalVisits")}
          value={stats?.totalVisits ?? 0}
          icon={<StethoscopeIcon />}
        />

        {canViewBilling && (
          <Card.Stat
            label={t("stats.outstandingBalance")}
            value={`${Number(stats?.outstandingBalance ?? 0)} D.A`}
            changeDirection={
              Number(stats?.outstandingBalance ?? 0) > 0 ? "down" : undefined
            }
            changeValue={
              Number(stats?.outstandingBalance ?? 0) > 0
                ? t("billing.status.unpaid")
                : undefined
            }
            icon={<BillIcon />}
          />
        )}

        {canViewAppointments && (
          <Card.Stat
            label={t("stats.upcomingAppointment")}
            value={
              stats?.upcomingAppointment?.appointmentTime ??
              t("stats.noUpcomingAppointment")
            }
            icon={<ClockIcon />}
          />
        )}
      </div>

      {/* Tabs */}
      <Card className={styles.tabsCard}>
        <Tabs tabs={visibleTabs} defaultTab="history" />
      </Card>

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={showDeleteDialog}
        onClose={() => setShowDeleteDialog(false)}
        onConfirm={async () => {
          const deleted = await handleDelete();

          if (deleted) {
            navigate("/patients");
          }
        }}
        title={t("deleteDialog.title")}
        description={t("deleteDialog.description", {
          name: `${patient?.firstName} ${patient?.lastName}`,
        })}
        confirmText={t("deleteDialog.confirm")}
        cancelText={t("deleteDialog.cancel")}
        loading={deleting}
      />

      <EditPatientModal
        open={showEditModal}
        onClose={() => setShowEditModal(false)}
        patient={patient}
        onSubmit={updatePatient}
        isSubmitting={isUpdating}
      />
    </div>
  );
}

// --- Inline SVGs ---

function EditIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  );
}

function CalendarIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  );
}

function StethoscopeIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4.8 2.3A.3.3 0 1 0 5 2H4a2 2 0 0 0-2 2v5a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6V4a2 2 0 0 0-2-2h-1a.2.2 0 1 0 .3.3" />
      <path d="M8 15v1a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6v-4" />
      <circle cx="20" cy="10" r="2" />
    </svg>
  );
}

function BillIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <line x1="12" y1="1" x2="12" y2="23" />
      <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
    </svg>
  );
}

function ClockIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  );
}
