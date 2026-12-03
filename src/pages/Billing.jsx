import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

import useBilling from "../hooks/useBilling";
import {
  formatDateTime,
  formatDateTimeForClinic,
} from "../utils/dateUtils";

import styles from "./Billing.module.css";

import Card from "../components/ui/Card";
import Table from "../components/ui/Table";
import Button from "../components/ui/Button";
import Badge from "../components/ui/Badge";
import Pagination from "../components/ui/Pagination";
import Alert from "../components/ui/Alert";
import Input from "../components/ui/Input";
import Select from "../components/ui/Select";
import ConfirmDialog from "../components/ui/ConfirmDialog";
import Modal from "../components/ui/Modal";
import Can from "../components/auth/Can";
import { PERMISSIONS } from "../constants/permissions";

function formatCurrency(value, language) {
  const locale = language?.startsWith("fr")
    ? "fr-DZ"
    : "en-DZ";

  return `${Number(value ?? 0).toLocaleString(locale)} D.A`;
}

function StatusBadge({ status, t }) {
  return status === "Paid" ? (
    <Badge variant="success">
      {t("status.paid")}
    </Badge>
  ) : (
    <Badge variant="warning">
      {t("status.unpaid")}
    </Badge>
  );
}

export default function BillingPage() {
  const navigate = useNavigate();
  const { t, i18n } = useTranslation("billing");

  const {
    bills,
    total,
    totalPages,
    currentPage,
    loading,
    actionLoading,
    error,

    changeFilter,
    setPage,
    setSearch,
    setDateRange,
    resetFilters,

    handleMarkPaid,
    handleUpdateAmount,
  } = useBilling("all");

  const [searchInput, setSearchInput] = useState("");
  const [statusSelect, setStatusSelect] = useState("All");
  const [dateFromInput, setDateFromInput] = useState("");
  const [dateToInput, setDateToInput] = useState("");
  const [dateError, setDateError] = useState("");

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmTarget, setConfirmTarget] = useState(null);

  const [editingBill, setEditingBill] = useState(null);
  const [editAmount, setEditAmount] = useState("");

  const [detailsBill, setDetailsBill] = useState(null);

  const language = i18n.resolvedLanguage || "en";

  const openPaymentConfirmation = (bill) => {
    setConfirmTarget(bill);
    setConfirmOpen(true);
  };

  const closePaymentConfirmation = () => {
    if (actionLoading) return;

    setConfirmOpen(false);
    setConfirmTarget(null);
  };

  const handleConfirmPayment = async () => {
    if (!confirmTarget) return;

    try {
      await handleMarkPaid(confirmTarget.id);

      setConfirmOpen(false);
      setConfirmTarget(null);
    } catch {
      // Error is handled by useBilling.
    }
  };

  const openEditAmount = (bill) => {
    setEditingBill(bill);
    setEditAmount(String(bill.amount ?? ""));
  };

  const closeEditAmount = () => {
    if (actionLoading) return;

    setEditingBill(null);
    setEditAmount("");
  };

  const handleSaveAmount = async () => {
    if (!editingBill) return;

    try {
      await handleUpdateAmount(editingBill.id, editAmount);

      setEditingBill(null);
      setEditAmount("");
    } catch {
      // Error is handled by useBilling.
    }
  };

  const handleApplyDates = () => {
    const fromValue = dateFromInput.trim();
    const toValue = dateToInput.trim();

    if (fromValue && toValue && fromValue > toValue) {
      setDateError(t("filters.dateError"));
      return;
    }

    setDateError("");
    changeFilter(statusSelect);
    setSearch(searchInput);
    setDateRange(fromValue, toValue);
  };

  const handleReset = () => {
    setSearchInput("");
    setStatusSelect("All");
    setDateFromInput("");
    setDateToInput("");
    setDateError("");

    resetFilters();
  };

  const columns = [
    {
      key: "date",
      label: t("table.columns.date"),
      sortable: true,
      width: "120px",
      render: (value) => (
        <span className="text-secondary text-sm">
          {formatDateTime(value)}
        </span>
      ),
    },

    {
      key: "patient",
      label: t("table.columns.patient"),
      render: (_, row) => (
        <button
          type="button"
          className={styles.patientButton}
          onClick={(event) => {
            event.stopPropagation();
            navigate(`/patients/${row.patient.id}`);
          }}
        >
          <span className={styles.patientName}>
            {row.patient.name}
          </span>
        </button>
      ),
    },

    {
      key: "appointment",
      label: t("table.columns.reason"),
      render: (_, row) => {
        const diagnosis =
          row.appointment.reason ||
          t("reason.default");

        const shortDiagnosis =
          diagnosis.length > 32
            ? `${diagnosis.slice(0, 32).trimEnd()}...`
            : diagnosis;

        return (
          <div className={styles.serviceCell}>
            <div className={styles.serviceName}>
              {shortDiagnosis}
            </div>
          </div>
        );
      },
    },

    {
      key: "amount",
      label: t("table.columns.amount"),
      sortable: true,
      align: "right",
      width: "130px",
      render: (value) => (
        <span className={styles.amount}>
          {formatCurrency(value, language)}
        </span>
      ),
    },

    {
      key: "status",
      label: t("table.columns.status"),
      sortable: true,
      align: "center",
      width: "110px",
      render: (value) => (
        <StatusBadge
          status={value}
          t={t}
        />
      ),
    },

    {
      key: "actions",
      label: t("table.columns.actions"),
      align: "right",
      width: "250px",
      render: (_, row) => (
        <div className={styles.actions}>
          <Button
            size="sm"
            variant="secondary"
            onClick={(event) => {
              event.stopPropagation();
              setDetailsBill(row);
            }}
          >
            {t("actions.details")}
          </Button>

          {row.status === "Unpaid" && (
            <>
              <Can permission={PERMISSIONS.BILLING.EDIT}>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={(event) => {
                    event.stopPropagation();
                    openEditAmount(row);
                  }}
                >
                  {t("actions.edit")}
                </Button>
              </Can>

              <Can permission={PERMISSIONS.BILLING.PAY}>
                <Button
                  size="sm"
                  variant="primary"
                  onClick={(event) => {
                    event.stopPropagation();
                    openPaymentConfirmation(row);
                  }}
                  loading={
                    actionLoading &&
                    confirmTarget?.id === row.id
                  }
                >
                  {t("actions.markPaid")}
                </Button>
              </Can>
            </>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className={`${styles.page} stagger`}>
      <div className="page-header">
        <div>
          <h1 className="page-header__title">
            {t("title")}
          </h1>

          <p className="page-header__subtitle">
            {t("subtitle")}
          </p>
        </div>
      </div>

      {error && (
        <Alert
          variant="danger"
          title={t("errors.title")}
          className="mb-4"
        >
          {error}
        </Alert>
      )}

      {/* Filters */}
      <Card className={styles.filtersCard}>
        {dateError && (
          <div
            className={styles.filterDateError}
            role="alert"
          >
            {dateError}
          </div>
        )}

        <div className={styles.filters}>
          <div className={styles.filterField}>
            <label className="form-label">
              {t("filters.searchPatient")}
            </label>

            <Input
              placeholder={t("filters.searchPlaceholder")}
              value={searchInput}
              onChange={(event) =>
                setSearchInput(event.target.value)
              }
            />
          </div>

          <div className={styles.filterField}>
            <Select
              label={t("filters.status")}
              value={statusSelect}
              options={[
                {
                  value: "All",
                  label: t("status.all"),
                },
                {
                  value: "Paid",
                  label: t("status.paid"),
                },
                {
                  value: "Unpaid",
                  label: t("status.unpaid"),
                },
              ]}
              onChange={(event) => {
                setStatusSelect(event.target.value);
              }}
            />
          </div>

          <div className={styles.filterField}>
            <label className="form-label">
              {t("filters.from")}
            </label>

            <Input
              type="date"
              value={dateFromInput}
              onChange={(event) => {
                setDateError("");
                setDateFromInput(event.target.value);
              }}
            />
          </div>

          <div className={styles.filterField}>
            <label className="form-label">
              {t("filters.to")}
            </label>

            <Input
              type="date"
              value={dateToInput}
              onChange={(event) => {
                setDateError("");
                setDateToInput(event.target.value);
              }}
            />
          </div>

          <div className={styles.filterActions}>
            <Button
              variant="primary"
              onClick={handleApplyDates}
            >
              {t("filters.apply")}
            </Button>

            <Button
              variant="secondary"
              onClick={handleReset}
            >
              {t("filters.reset")}
            </Button>
          </div>
        </div>
      </Card>

      {/* Transactions */}
      <Card
        padding="none"
        className={styles.tableCard}
      >
        <Table
          columns={columns}
          data={bills}
          loading={loading}
          loadingRows={10}
          onRowClick={(row) => setDetailsBill(row)}
          emptyMessage={t("table.empty")}
        />
      </Card>

      {!loading &&
        bills.length > 0 &&
        totalPages > 1 && (
          <div className="flex justify-end mt-4">
            <Pagination
              page={currentPage}
              totalPages={totalPages}
              onChange={setPage}
            />
          </div>
        )}

      {/* Payment Confirmation */}
      <ConfirmDialog
        open={confirmOpen}
        onClose={closePaymentConfirmation}
        onConfirm={handleConfirmPayment}
        title={t("confirmPayment.title")}
        description={
          confirmTarget
            ? t("confirmPayment.description", {
                patient: confirmTarget.patient.name,
                amount: formatCurrency(
                  confirmTarget.amount,
                  language,
                ),
              })
            : t("confirmPayment.generic")
        }
        confirmText={t("actions.markPaid")}
        confirmVariant="primary"
        cancelText={t("actions.cancel")}
        loading={actionLoading}
      />

      {/* Edit Amount */}
      <Modal
        open={!!editingBill}
        onClose={closeEditAmount}
        title={t("editAmount.title")}
        size="sm"
      >
        {editingBill && (
          <div className={styles.editAmount}>
            <div className={styles.editPatient}>
              <div className={styles.detailsLabel}>
                {t("details.patient")}
              </div>

              <div className={styles.detailsPatientName}>
                {editingBill.patient.name}
              </div>
            </div>

            <div>
              <label className="form-label">
                {t("details.amount")}
              </label>

              <Input
                type="number"
                min="0"
                step="0.01"
                value={editAmount}
                onChange={(event) =>
                  setEditAmount(event.target.value)
                }
                autoFocus
              />
            </div>

            <div className={styles.editActions}>
              <Button
                variant="secondary"
                onClick={closeEditAmount}
                disabled={actionLoading}
              >
                {t("actions.cancel")}
              </Button>

              <Button
                variant="primary"
                loading={actionLoading}
                onClick={handleSaveAmount}
              >
                {t("editAmount.save")}
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Billing Details */}
      <Modal
        open={!!detailsBill}
        onClose={() => setDetailsBill(null)}
        title={t("details.title")}
        size="sm"
      >
        {detailsBill && (
          <div className={styles.details}>
            <div className={styles.detailsHeader}>
              <div className={styles.detailsPatient}>
                <div className={styles.detailsLabel}>
                  {t("details.patient")}
                </div>

                <div className={styles.detailsPatientName}>
                  {detailsBill.patient.name}
                </div>
              </div>

              <StatusBadge
                status={detailsBill.status}
                t={t}
              />
            </div>

            <div className={styles.detailsGrid}>
              <DetailItem
                label={t("details.amount")}
                value={formatCurrency(
                  detailsBill.amount,
                  language,
                )}
              />

              <DetailItem
                label={t("details.billingDate")}
                value={formatDateTimeForClinic(
                  detailsBill.date,
                )}
              />

              <DetailItem
                label={t("details.appointment")}
                value={`#APT-${String(
                  detailsBill.appointment.id,
                ).padStart(4, "0")}`}
              />

              <DetailItem
                label={t("details.appointmentDate")}
                value={
                  detailsBill.appointment.date
                }
              />
            </div>

            <div>
              <div className={styles.detailsLabel}>
                {t("details.reason")}
              </div>

              <div className={styles.detailsValue}>
                {detailsBill.appointment.reason ||
                  t("reason.default")}
              </div>
            </div>

            {detailsBill.paidAt && (
              <div>
                <div className={styles.detailsLabel}>
                  {t("details.paidAt")}
                </div>

                <div className={styles.detailsValue}>
                  {formatDateTimeForClinic(
                    detailsBill.paidAt,
                  )}
                </div>
              </div>
            )}

            <div className={styles.detailsActions}>
              <Button
                variant="secondary"
                onClick={() =>
                  navigate(
                    `/patients/${detailsBill.patient.id}`,
                  )
                }
              >
                {t("details.viewPatient")}
              </Button>

              <Button
                variant="secondary"
                onClick={() =>
                  navigate(
                    `/appointments/${detailsBill.appointment.id}`,
                  )
                }
              >
                {t("details.viewAppointment")}
              </Button>

              {detailsBill.status === "Unpaid" && (
                <Can permission={PERMISSIONS.BILLING.PAY}>
                  <Button
                    variant="primary"
                    onClick={() => {
                      setDetailsBill(null);
                      openPaymentConfirmation(
                        detailsBill,
                      );
                    }}
                  >
                    {t("actions.markPaid")}
                  </Button>
                </Can>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

function DetailItem({ label, value }) {
  return (
    <div className={styles.detailsItem}>
      <div className={styles.detailsLabel}>
        {label}
      </div>

      <div className={styles.detailsValue}>
        {value}
      </div>
    </div>
  );
}