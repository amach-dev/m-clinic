import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

import useDoctors from "../hooks/useDoctors";
import { useAuth } from "../context/AuthContext";
import { PERMISSIONS } from "../constants/permissions";
import Alert from "../components/ui/Alert";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import Pagination from "../components/ui/Pagination";
import Table from "../components/ui/Table";
import DoctorModal from "../features/doctors/components/DoctorModal";
import styles from "./Doctors.module.css";

export default function DoctorsPage() {
  const { t } = useTranslation("doctors");
  const navigate = useNavigate();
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
  } = useDoctors();

  const [doctorModalOpen, setDoctorModalOpen] = useState(false);
  const [filtersInput, setFiltersInput] = useState({
    search: filters.search,
    specialization: filters.specialization,
  });

  async function handleDoctorSubmit(values) {
    await createDoctor(values);
  }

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
              setDoctorModalOpen(true);
            }}
          >
            {t("actions.add")}
          </Button>
        )}
      </div>

      {error && (
        <div className={styles.alert}>
          <Alert variant="danger" title={t("errors.title")}>
            {error}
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
        onRowClick={(doctor) => navigate(`/doctors/${doctor.id}`)}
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
        doctor={null}
        onClose={() => setDoctorModalOpen(false)}
        onSubmit={handleDoctorSubmit}
        isSubmitting={saving}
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

