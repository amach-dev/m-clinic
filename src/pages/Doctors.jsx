import { useState } from "react";
import { useTranslation } from "react-i18next";

import useDoctors from "../hooks/useDoctors";
import { useAuth } from "../context/AuthContext";
import { PERMISSIONS } from "../constants/permissions";
import * as doctorService from "../services/doctorService";
import Alert from "../components/ui/Alert";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import ConfirmDialog from "../components/ui/ConfirmDialog";
import ActionMenu from "../components/ui/ActionMenu";
import Input from "../components/ui/Input";
import Pagination from "../components/ui/Pagination";
import Table from "../components/ui/Table";
import DoctorDetailsModal from "../features/doctors/components/DoctorDetailsModal";
import DoctorModal from "../features/doctors/components/DoctorModal";
import DoctorUserLinkModal from "../features/doctors/components/DoctorUserLinkModal";
import styles from "./Doctors.module.css";

function getErrorMessage(error, fallback) {
  const detail = error.response?.data?.detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) {
    return detail.map((item) => item.msg).join(", ");
  }
  return error.message || fallback;
}

export default function DoctorsPage() {
  const { t } = useTranslation("doctors");
  const { can } = useAuth();
  const {
    doctors,
    loading,
    saving,
    error,
    totalCount,
    totalPages,
    filters,
    updateFilters,
    setPage,
    createDoctor,
    updateDoctor,
    updateDoctorStatus,
    setDoctorUser,
  } = useDoctors();

  const [doctorModalOpen, setDoctorModalOpen] = useState(false);
  const [editingDoctor, setEditingDoctor] = useState(null);
  const [detailsDoctor, setDetailsDoctor] = useState(null);
  const [userLinkDoctor, setUserLinkDoctor] = useState(null);
  const [statusTarget, setStatusTarget] = useState(null);
  const [actionError, setActionError] = useState(null);
  const [filtersInput, setFiltersInput] = useState({
    search: filters.search,
    specialization: filters.specialization,
  });

  async function handleEdit(doctor) {
    setActionError(null);

    try {
      const details = await doctorService.getDoctorById(doctor.id);
      setEditingDoctor(details);
      setDoctorModalOpen(true);
    } catch (loadError) {
      setActionError(getErrorMessage(loadError, t("errors.load")));
    }
  }

  async function handleDoctorSubmit(values) {
    if (editingDoctor) {
      await updateDoctor(editingDoctor.id, values);
    } else {
      await createDoctor(values);
    }
  }

  async function handleStatusChange() {
    if (!statusTarget) return;
    setActionError(null);

    try {
      await updateDoctorStatus(statusTarget.id, !statusTarget.isActive);
      setStatusTarget(null);
    } catch (statusError) {
      setActionError(getErrorMessage(statusError, t("errors.updateStatus")));
    }
  }

  const canEditDoctors = can(PERMISSIONS.DOCTORS.DOCTORS_EDIT);
  const columns = [
    {
      key: "fullName",
      label: t("table.columns.name"),
      width: "24%",
      sortable: true,
      render: (name) => (
        <div className={styles.nameCell}>
          <div className={styles.avatar}>
            {name?.trim()?.[0]?.toUpperCase() ?? "?"}
          </div>
          <div>
            <div className={styles.name}>{name}</div>
          </div>
        </div>
      ),
    },
    {
      key: "specialization",
      label: t("table.columns.specialization"),
      width: "18%",
      sortable: true,
    },
    {
      key: "licenseNumber",
      label: t("table.columns.licenseNumber"),
      width: "16%",
      render: (value) => value ?? "",
    },
    {
      key: "phone",
      label: t("table.columns.phone"),
      width: "15%",
      render: (value) => value ?? "",
    },
    {
      key: "isOnLeave",
      label: t("table.columns.leaveStatus"),
      width: "12%",
      render: (isOnLeave) => (
        <Badge variant={isOnLeave ? "warning" : "success"}>
          {t(isOnLeave ? "timeOff.onLeave" : "timeOff.notOnLeave")}
        </Badge>
      ),
    },
    ...(canEditDoctors
      ? [
          {
            key: "actions",
            label: t("table.columns.actions"),
            align: "right",
            width: "72px",
            render: (_, doctor) => (
              <ActionMenu
                trigger={<MoreIcon />}
                ariaLabel={t("table.columns.actions")}
                items={[
                  {
                    label: t("actions.view"),
                    icon: <EyeIcon />,
                    onClick: () => setDetailsDoctor(doctor),
                  },
                  {
                    label: t("actions.edit"),
                    icon: <EditIcon />,
                    onClick: () => handleEdit(doctor),
                  },
                  ...(can(PERMISSIONS.USERS.VIEW)
                    ? [
                        {
                          label: t("actions.account"),
                          icon: <AccountIcon />,
                          onClick: () => setUserLinkDoctor(doctor),
                        },
                      ]
                    : []),
                  { divider: true },
                  {
                    label: t(
                      doctor.isActive
                        ? "actions.deactivate"
                        : "actions.activate",
                    ),
                    icon: doctor.isActive ? <PauseIcon /> : <CheckIcon />,
                    danger: doctor.isActive,
                    onClick: () => setStatusTarget(doctor),
                  },
                ]}
              />
            ),
          },
        ]
      : []),
  ];

  return (
    <div className="stagger">
      <div className="page-header">
        <div>
          <h1 className="page-header__title">{t("title")}</h1>
          <p className="page-header__subtitle">
            {t("header.totalRecords", { count: totalCount })}
          </p>
        </div>
        {can(PERMISSIONS.DOCTORS.DOCTORS_CREATE) && (
          <Button
            variant="primary"
            leftIcon={<PlusIcon />}
            onClick={() => {
              setEditingDoctor(null);
              setDoctorModalOpen(true);
            }}
          >
            {t("actions.add")}
          </Button>
        )}
      </div>

      {(error || actionError) && (
        <div className={styles.alert}>
          <Alert variant="danger" title={t("errors.title")}>
            {actionError || error}
          </Alert>
        </div>
      )}

      <div className={styles.toolbar}>
        <Input
          value={filtersInput.search}
          onChange={(event) =>
            setFiltersInput((current) => ({
              ...current,
              search: event.target.value,
            }))
          }
          placeholder={t("filters.search")}
          aria-label={t("filters.search")}
          maxLength={100}
        />
        <Input
          value={filtersInput.specialization}
          onChange={(event) =>
            setFiltersInput((current) => ({
              ...current,
              specialization: event.target.value,
            }))
          }
          placeholder={t("filters.specialization")}
          aria-label={t("filters.specialization")}
          maxLength={100}
        />
        <div className={styles.filterActions}>
          <Button
            variant="primary"
            onClick={() => updateFilters(filtersInput)}
          >
            {t("filters.apply")}
          </Button>
          <Button
            variant="secondary"
            onClick={() => {
              const clearedFilters = {
                search: "",
                specialization: "",
              };
              setFiltersInput(clearedFilters);
              updateFilters(clearedFilters);
            }}
          >
            {t("filters.reset")}
          </Button>
        </div>
      </div>

      <Table
        columns={columns}
        data={doctors}
        loading={loading}
        loadingRows={8}
        emptyMessage={
          filters.search || filters.specialization
            ? t("table.empty.filtered")
            : t("table.empty.initial")
        }
        onRowClick={setDetailsDoctor}
      />

      {!loading && totalPages > 1 && (
        <div className={styles.pagination}>
          <Pagination
            page={filters.page}
            totalPages={totalPages}
            onChange={setPage}
            ariaLabel={t("pagination.label")}
            previousLabel={t("pagination.previous")}
            nextLabel={t("pagination.next")}
            getPageLabel={(page) => t("pagination.page", { page })}
          />
        </div>
      )}

      <DoctorModal
        open={doctorModalOpen}
        doctor={editingDoctor}
        onClose={() => {
          setDoctorModalOpen(false);
          setEditingDoctor(null);
        }}
        onSubmit={handleDoctorSubmit}
        isSubmitting={saving}
      />

      <DoctorUserLinkModal
        open={!!userLinkDoctor}
        doctor={userLinkDoctor}
        onClose={() => setUserLinkDoctor(null)}
        onSubmit={(userId) =>
          setDoctorUser(userLinkDoctor.id, userId)
        }
        isSubmitting={saving}
      />

      <DoctorDetailsModal
        doctor={detailsDoctor}
        onClose={() => setDetailsDoctor(null)}
      />

      <ConfirmDialog
        open={!!statusTarget}
        onClose={() => setStatusTarget(null)}
        onConfirm={handleStatusChange}
        title={t(
          statusTarget?.isActive
            ? "statusDialog.deactivateTitle"
            : "statusDialog.activateTitle",
        )}
        description={t(
          statusTarget?.isActive
            ? "statusDialog.deactivateDescription"
            : "statusDialog.activateDescription",
          { name: statusTarget?.fullName ?? "" },
        )}
        confirmText={t(
          statusTarget?.isActive ? "actions.deactivate" : "actions.activate",
        )}
        cancelText={t("actions.cancel")}
        loading={saving}
      />
    </div>
  );
}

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
      aria-hidden="true"
    >
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}

function MoreIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <circle cx="5" cy="12" r="1.75" />
      <circle cx="12" cy="12" r="1.75" />
      <circle cx="19" cy="12" r="1.75" />
    </svg>
  );
}

function EditIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" />
    </svg>
  );
}

function EyeIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function AccountIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="8" r="4" />
      <path d="M5 21a7 7 0 0 1 14 0" />
    </svg>
  );
}

function PauseIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="4" y="4" width="16" height="16" rx="3" />
      <path d="M10 9v6M14 9v6" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m5 12 4 4L19 6" />
    </svg>
  );
}
