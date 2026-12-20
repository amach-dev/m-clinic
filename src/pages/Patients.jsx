import { useTranslation } from "react-i18next";
import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { formatDateTimeForClinic } from "../utils/dateUtils";

import usePatients from "../hooks/usePatients";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import Table from "../components/ui/Table";
import Pagination from "../components/ui/Pagination";
import Alert from "../components/ui/Alert";
import Can from "../components/auth/Can";
import { PERMISSIONS } from "../constants/permissions";
import AddPatientModal from "../features/patients/components/AddPatientModal";

import styles from "./Patients.module.css";

export default function PatientsPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const { t } = useTranslation("patients");
  const { can } = useAuth();
  const canViewBilling = can(PERMISSIONS.BILLING.VIEW);

  const [showAddModal, setShowAddModal] = useState(false);
  const [isCreating, setIsCreating] = useState(false);

  // Deep linking:
  // /patients?modal=patient
  useEffect(() => {
    const params = new URLSearchParams(
      location.search,
    );

    if (params.get("modal") === "patient") {
      setShowAddModal(true);
    }
  }, [location.search]);

  const {
    patients,
    loading,
    error,
    totalCount,
    totalPages,
    filters,
    updateFilters,
    setPage,
    addPatient,
    searchInputRef,
  } = usePatients();

  function getPatientAge(patient) {
    if (!patient?.age) {
      return "";
    }

    const unit = patient.age.unit;
    const value = patient.age.value;

    const unitKey =
      unit === "year"
        ? "age.units.year"
        : unit === "month"
          ? "age.units.month"
          : "age.units.day";

    return `${value}${t(unitKey)}`;
  }

  function formatPatientDate(value) {
    const formatted = formatDateTimeForClinic(value);
    return formatted ? formatted.split(" · ")[0] : "";
  }

  const handleAddPatient = async (data) => {
    setIsCreating(true);

    try {
      await addPatient(data);
    } catch (err) {
      throw err;
    } finally {
      setIsCreating(false);
    }
  };

  const columns = [
    {
      key: "name",
      label: t("table.columns.patient"),
      width: "40%",
      sortable: true,

      render: (_, row) => (
        <div className={styles.patientCell}>
          <div className={styles.avatar}>
            {row.firstName?.[0]}
            {row.lastName?.[0]}
          </div>

          <div>
            <div className={styles.patientName}>
              {row.firstName} {row.lastName}
            </div>

            <div className={styles.patientMeta}>
              {row.gender}

              {row.age
                ? ` • ${getPatientAge(row)}`
                : ""}
            </div>
          </div>
        </div>
      ),
    },

    {
      key: "phone",
      label: t("table.columns.phone"),
      width: "28%",
    },

    ...(canViewBilling
      ? [
          {
            key: "balance",
            label: t("table.columns.balance"),
            width: "16%",
            sortable: true,
            align: "right",
            render: (val) =>
              val > 0 ? (
                <span className={styles.balanceOwed}>{val} D.A</span>
              ) : (
                <span className={styles.balanceClear}>--</span>
              ),
          },
        ]
      : []),

    {
      key: "createdAt",
      label: t("table.columns.added"),
      width: "16%",
      sortable: true,

      render: (val) => (
        <span className="text-secondary text-sm">
          {formatPatientDate(val)}
        </span>
      ),
    },
  ];

  return (
    <div className="stagger">
      {/* Page Header */}
      <div className="page-header">
        <div>
          <h1 className="page-header__title">
            {t("title")}
          </h1>

          <p className="page-header__subtitle">
            {t("header.totalRecords", {
              count: totalCount,
            })}
          </p>
        </div>

        <Can permission={PERMISSIONS.PATIENTS.CREATE}>
          <Button
            variant="primary"
            leftIcon={<PlusIcon />}
            onClick={() =>
              setShowAddModal(true)
            }
          >
            {t("actions.addPatient")}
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

      {/* Search Toolbar */}
      <div className={styles.toolbar}>
        <div className={styles.searchWrapper}>
          <Input
            ref={searchInputRef}
            placeholder={t(
              "search.placeholder",
            )}
            rightAction={
              <button
                type="button"
                onClick={() =>
                  searchInputRef.current?.focus()
                }
                aria-label={t(
                  "search.focus",
                )}
              >
                <SearchIcon />
              </button>
            }
            value={filters.search}
            onChange={(e) =>
              updateFilters({
                search: e.target.value,
              })
            }
            fullWidth
          />
        </div>
      </div>

      {/* Data Table */}
      <Table
        columns={columns}
        data={patients}
        loading={loading}
        loadingRows={15}
        emptyMessage={
          filters.search
            ? t("table.empty.search")
            : t("table.empty.initial")
        }
        onRowClick={(row) =>
          navigate(`/patients/${row.id}`)
        }
        rowClassName={(row) =>
          canViewBilling && row.balance > 0
            ? "patient-row--highlight"
            : ""
        }
      />

      {/* Pagination */}
      {!loading && patients.length > 0 && (
        <div className={styles.paginationWrapper}>
          <Pagination
            page={filters.page}
            totalPages={totalPages}
            onChange={setPage}
          />
        </div>
      )}

      {/* Add Modal */}
      <AddPatientModal
        open={showAddModal}
        onClose={() => {
          setShowAddModal(false);
          navigate("/patients");
        }}
        onSubmit={handleAddPatient}
        isSubmitting={isCreating}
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

function SearchIcon() {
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
      <circle
        cx="11"
        cy="11"
        r="8"
      />

      <line
        x1="21"
        y1="21"
        x2="16.65"
        y2="16.65"
      />
    </svg>
  );
}