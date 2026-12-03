import { useTranslation } from "react-i18next";
import { useParams, useNavigate } from "react-router-dom";

import {
  AppointmentStatus,
  ALLOWED_STATUSES,
  APPOINTMENT_STATUS_COLORS,
  APPOINTMENT_STATUS_KEYS,
} from "../constants/appointment-status";

import useAppointmentDetails from "../hooks/useAppointmentDetails";
import { useSettingsContext } from "../context/SettingsContext";

import Button from "../components/ui/Button";
import EmptyState from "../components/ui/EmptyState";
import Tabs from "../components/ui/Tabs";
import Card from "../components/ui/Card";
import Skeleton from "../components/ui/Skeleton";
import Alert from "../components/ui/Alert";
import Can from "../components/auth/Can";
import ConfirmDialog from "../components/ui/ConfirmDialog";
import { PERMISSIONS } from "../constants/permissions";

import CreateVisitModal from "../features/visits/components/CreateVisitModal";
import EditAppointmentModal from "../features/appointments/components/EditAppointmentModal";

import { printLabRequest } from "../features/visits/print/printLabRequest";
import { printPrescription } from "../features/visits/print/printPrescription";

import styles from "./AppointmentDetails.module.css";

export default function AppointmentDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { t } = useTranslation("appointments");

  const {
    data,
    updateStatus,
    markBillAsPaid,
    handleDelete,
    deleting,
    showDeleteDialog,
    setShowDeleteDialog,
    updating,
    updateAppointment,
    showVisitModal,
    setShowVisitModal,
    showMoreMenu,
    setShowMoreMenu,
    showStatusMenu,
    setShowStatusMenu,
    showEditModal,
    setShowEditModal,
    statusRef,
    moreRef,
    loading,
    error,
    notFound,
    refetch,
  } = useAppointmentDetails(id);

  const {
    appointment,
    patient,
    visit,
    prescriptions = [],
    labOrders = [],
    billing,
  } = data || {};

  const { settings } = useSettingsContext();

  const resolvedClinicName =
    settings.clinicName || "clinic";
  const resolvedClinicLogo =
    settings.clinicLogo || "";
  const resolvedClinicPhone =
    settings.clinicPhone || "";
  const resolvedClinicPhone2 =
    settings.clinicPhone2 || "";
  const resolvedClinicSlogan =
    settings.clinicSlogan || "";
  const doctorName =
    settings.doctorName || "";
  const doctorSpecialty =
    settings.doctorSpecialty || "";
  const resolvedClinicAddress =
    settings.clinicAddress || "";

  function translateStatus(status) {
    const key = APPOINTMENT_STATUS_KEYS[status];

    return key ? t(key) : status;
  }

  function translateBillingStatus(status) {
    if (status === "Paid") {
      return t("billing.status.paid");
    }

    if (status === "Unpaid") {
      return t("billing.status.unpaid");
    }

    return t("billing.status.unknown");
  }

  if (loading) {
    return (
      <div className={styles.container}>
        <Skeleton
          variant="heading"
          className="mb-4"
          style={{ width: "300px" }}
        />

        <Skeleton
          variant="text"
          className="mb-8"
          style={{ width: "150px" }}
        />

        <div className={styles.statsGrid}>
          {[...Array(4)].map((_, i) => (
            <Skeleton
              key={i}
              variant="card"
            />
          ))}
        </div>

        <Skeleton
          variant="card"
          className="mt-6"
          style={{ height: 300 }}
        />
      </div>
    );
  }

  if (error || notFound || !appointment) {
    return (
      <div className={styles.container}>
        <Alert
          variant="danger"
          title={
            notFound
              ? t("errors.notFound")
              : t("errors.loadAppointment")
          }
        >
          {error ||
            t("errors.appointmentNotFound")}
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

  const formattedId = `#APT-${String(
    appointment.id,
  ).padStart(4, "0")}`;

  const isVisitAllowed =
    appointment.status ===
      AppointmentStatus.SCHEDULED &&
    !visit;

  const handlePrintPrescription = () => {
    try {
      printPrescription({
        patient,
        completedAt:
          appointment?.completedAt,
        prescriptions,
        clinicName:
          resolvedClinicName,
        clinicLogo:
          resolvedClinicLogo,
        clinicPhone:
          resolvedClinicPhone,
        clinicPhone2:
          resolvedClinicPhone2,
        clinicAddress:
          resolvedClinicAddress,
        clinicSlogan:
          resolvedClinicSlogan,
        doctorName,
        doctorSpecialty,
      });
    } catch (printError) {
      console.error(
        "Error printing prescription:",
        printError,
      );
    }
  };

  const handlePrintLabRequest = () => {
    if (!labOrders || labOrders.length === 0) {
      return;
    }

    try {
      printLabRequest({
        patient,
        completedAt:
          appointment?.completedAt,
        labOrders,
        clinicName:
          resolvedClinicName,
        clinicLogo:
          resolvedClinicLogo,
        clinicPhone:
          resolvedClinicPhone,
        clinicPhone2:
          resolvedClinicPhone2,
        clinicAddress:
          resolvedClinicAddress,
        clinicSlogan:
          resolvedClinicSlogan,
        doctorName,
        doctorSpecialty,
      });
    } catch (printError) {
      console.error(
        "Error printing lab request:",
        printError,
      );
    }
  };

  const visitContent = visit ? (
    <div className={styles.visitContent}>
      <section className={styles.visitSection}>
        <span className={styles.label}>
          {t("visit.diagnosis")}
        </span>

        <p className={styles.visitValue}>
          {visit.diagnosis ||
            t("visit.noDiagnosis")}
        </p>
      </section>

      <section className={styles.visitSection}>
        <span className={styles.label}>
          {t("visit.notes")}
        </span>

        <p className={styles.visitValue}>
          {visit.notes ||
            t("visit.noNotes")}
        </p>
      </section>

      <div className={styles.visitMeta}>
        <div className={styles.metaItem}>
          <span
            className={styles.metaLabel}
          >
            {t("visit.createdOn")}
          </span>

          <span
            className={styles.metaValue}
          >
            {visit.createdAt}
          </span>
        </div>

        {visit.updatedAt && (
          <div className={styles.metaItem}>
            <span
              className={styles.metaLabel}
            >
              {t("visit.lastUpdated")}
            </span>

            <span
              className={styles.metaValue}
            >
              {visit.updatedAt}
            </span>
          </div>
        )}
      </div>
    </div>
  ) : (
    <EmptyState
      title={t("visit.empty.title")}
      description={t(
        "visit.empty.description",
      )}
    />
  );

  const prescriptionsContent =
    prescriptions &&
    prescriptions.length > 0 ? (
      <div
        className={styles.tabContentWrapper}
      >
        <div
          className={styles.tabSectionHeader}
        >
          <span
            className={
              styles.tabSectionCount
            }
          >
            {t("prescriptions.count", {
              count: prescriptions.length,
            })}
          </span>
          <Can permission={PERMISSIONS.PRESCRIPTIONS.PRINT}>
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<PrintIcon />}
              onClick={
                handlePrintPrescription
              }
            >
              {t("prescriptions.print")}
            </Button>
          </Can>
        </div>

        <div className={styles.itemGrid}>
          {prescriptions.map(
            (rx, index) => (
              <Card
                key={rx.id}
                padding={4}
                className={styles.itemCard}
              >
                <div
                  className={
                    styles.itemHeader
                  }
                >
                  <div
                    className={
                      styles.itemHeaderTitle
                    }
                  >
                    <span
                      className={
                        styles.itemIndexBadge
                      }
                    >
                      #{index + 1}
                    </span>

                    <h3
                      className={
                        styles.itemName
                      }
                    >
                      {rx.medicineName}
                    </h3>
                  </div>

                  {rx.duration &&
                    rx.duration !== "-" && (
                      <span
                        className={
                          styles.itemDurationBadge
                        }
                      >
                        {rx.duration}
                      </span>
                    )}
                </div>

                <div
                  className={
                    styles.itemBody
                  }
                >
                  <div
                    className={
                      styles.itemMetaList
                    }
                  >
                    <p>
                      <span
                        className={
                          styles.itemMetaLabel
                        }
                      >
                        {t(
                          "prescriptions.fields.dosage",
                        )}
                        :
                      </span>{" "}
                      {rx.dosage}
                    </p>

                    <p>
                      <span
                        className={
                          styles.itemMetaLabel
                        }
                      >
                        {t(
                          "prescriptions.fields.frequency",
                        )}
                        :
                      </span>{" "}
                      {rx.frequency}
                    </p>

                    <p>
                      <span
                        className={
                          styles.itemMetaLabel
                        }
                      >
                        {t(
                          "prescriptions.fields.quantity",
                        )}
                        :
                      </span>{" "}
                      {rx.quantity}
                    </p>
                  </div>

                  {rx.instructions && (
                    <div
                      className={
                        styles.itemInstructionsWrapper
                      }
                    >
                      <span
                        className={
                          styles.itemSectionLabel
                        }
                      >
                        {t(
                          "prescriptions.instructions.title",
                        )}
                      </span>

                      <p
                        className={
                          styles.itemInstructions
                        }
                      >
                        {rx.instructions}
                      </p>
                    </div>
                  )}
                </div>
              </Card>
            ),
          )}
        </div>
      </div>
    ) : (
      <EmptyState
        title={t("prescriptions.empty.title")}
        description={t(
          "prescriptions.empty.description",
        )}
      />
    );

  const labOrdersContent =
    labOrders &&
    labOrders.length > 0 ? (
      <div
        className={styles.tabContentWrapper}
      >
        <div
          className={styles.tabSectionHeader}
        >
          <span
            className={
              styles.tabSectionCount
            }
          >
            {t("labOrders.count", {
              count: labOrders.length,
            })}
          </span>
          <Can permission={PERMISSIONS.LAB_ORDERS.PRINT}>
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<PrintIcon />}
              onClick={handlePrintLabRequest}
            >
              {t("labOrders.print")}
            </Button>
          </Can>
        </div>

        <div className={styles.itemGrid}>
          {labOrders.map(
            (lab, index) => (
              <Card
                key={
                  lab.id ??
                  `${lab.testName}-${index}`
                }
                padding={4}
                className={styles.itemCard}
              >
                <div
                  className={
                    styles.itemHeader
                  }
                >
                  <div
                    className={
                      styles.itemHeaderTitle
                    }
                  >
                    <span
                      className={
                        styles.itemIndexBadge
                      }
                    >
                      #{index + 1}
                    </span>

                    <h3
                      className={
                        styles.itemName
                      }
                    >
                      {lab.testName}
                    </h3>
                  </div>
                </div>

                <div
                  className={
                    styles.itemBody
                  }
                >
                  {lab.instructions && (
                    <div
                      className={
                        styles.itemInstructionsWrapper
                      }
                    >
                      <span
                        className={
                          styles.itemSectionLabel
                        }
                      >
                        {t(
                          "labOrders.instructions.title",
                        )}
                      </span>

                      <p
                        className={
                          styles.itemInstructions
                        }
                      >
                        {lab.instructions}
                      </p>
                    </div>
                  )}
                </div>
              </Card>
            ),
          )}
        </div>
      </div>
    ) : (
      <EmptyState
        title={t("labOrders.empty.title")}
        description={t(
          "labOrders.empty.description",
        )}
      />
    );

  const billingContent = billing ? (
    <div className={styles.billingContent}>
      <section
        className={
          styles.billingAmountBlock
        }
      >
        <span className={styles.label}>
          {t("billing.consultationFee")}
        </span>

        <div
          className={styles.billingAmount}
        >
          <span>{billing.amount}</span>

          <span
            className={
              styles.billingCurrency
            }
          >
            D.A
          </span>
        </div>
      </section>

      <div className={styles.billingInfo}>
        <div
          className={
            styles.billingInfoItem
          }
        >
          <span
            className={styles.metaLabel}
          >
            {t("billing.paymentStatus")}
          </span>

          <span
            className={styles.metaValue}
          >
            {translateBillingStatus(
              billing.status,
            )}
          </span>
        </div>

        <div
          className={
            styles.billingInfoItem
          }
        >
          <span
            className={styles.metaLabel}
          >
            {t("billing.paidAt")}
          </span>

          <span
            className={styles.metaValue}
          >
            {billing.paidAt ||
              t("billing.notPaidYet")}
          </span>
        </div>
      </div>

      {billing.status === "Unpaid" && (
        <div
          className={
            styles.billingActions
          }
        >
          <Can permission={PERMISSIONS.BILLING.PAY}>
            <Button
              variant="primary"
              size="sm"
              onClick={() =>
                markBillAsPaid(
                  billing.id,
                )
              }
            >
              {t("billing.markAsPaid")}
            </Button>
          </Can>
        </div>
      )}
    </div>
  ) : (
    <EmptyState
      title={t("billing.empty.title")}
      description={t(
        "billing.empty.description",
      )}
    />
  );

  const tabs = [
    {
      id: "visit",
      label: t("tabs.visit"),
      content: visitContent,
    },

    {
      id: "prescriptions",
      label: t("tabs.prescriptions"),
      count: prescriptions?.length,
      content: prescriptionsContent,
    },

    {
      id: "lab-orders",
      label: t("tabs.labOrders"),
      count: labOrders?.length,
      content: labOrdersContent,
    },

    {
      id: "billing",
      label: t("tabs.billing"),
      content: billingContent,
    },
  ];

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.headerLeft}>
          <button
            type="button"
            className={styles.backBtn}
            onClick={() => navigate(-1)}
            aria-label={t(
              "actions.goBack",
            )}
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
            <div className={styles.titleRow}>
              <h1 className={styles.title}>
                {t("header.title", {
                  id: formattedId,
                })}
              </h1>

              <Can permission={PERMISSIONS.APPOINTMENTS.EDIT}>
                <div
                  className={
                    styles.statusWrapper
                  }
                  ref={statusRef}
                >
                  <button
                    type="button"
                    className={
                      styles.statusTrigger
                    }
                    disabled={
                      appointment.status !==
                      AppointmentStatus.SCHEDULED
                    }
                    onClick={() => {
                      if (
                        appointment.status !==
                        AppointmentStatus.SCHEDULED
                      ) {
                        return;
                      }

                      setShowStatusMenu(
                        (prev) => !prev,
                      );

                      setShowMoreMenu(
                        false,
                      );
                    }}
                  >
                    <span
                      className={
                        styles.statusDot
                      }
                      style={{
                        backgroundColor:
                          APPOINTMENT_STATUS_COLORS[
                            appointment.status
                          ],
                      }}
                    />

                    <span>
                      {translateStatus(
                        appointment.status,
                      )}
                    </span>

                    {appointment.status ===
                      AppointmentStatus.SCHEDULED && (
                      <svg
                        width="12"
                        height="12"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M6 9l6 6 6-6" />
                      </svg>
                    )}
                  </button>

                  {showStatusMenu &&
                    appointment.status ===
                      AppointmentStatus.SCHEDULED && (
                      <div
                        className={
                          styles.dropdownMenu
                        }
                        role="menu"
                      >
                        {Object.values(
                          ALLOWED_STATUSES,
                        ).map((status) => (
                          <button
                            type="button"
                            key={status}
                            className={
                              styles.dropdownItem
                            }
                            onClick={() =>
                              updateStatus(
                                appointment,
                                status,
                              )
                            }
                            role="menuitem"
                          >
                            <span
                              className={
                                styles.statusDot
                              }
                              style={{
                                backgroundColor:
                                  APPOINTMENT_STATUS_COLORS[
                                    status
                                  ],
                              }}
                            />

                            <span
                              className={
                                styles.dropdownText
                              }
                            >
                              {translateStatus(
                                status,
                              )}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                </div>
              </Can>
            </div>

            <p
              className={
                styles.subtitle
              }
            >
              {t("header.createdOn", {
                date: appointment.createdAt,
              })}
            </p>
          </div>
        </div>

        <div className={styles.headerActions}>
          {isVisitAllowed && (
            <Can permission={PERMISSIONS.VISITS.CREATE}>
              <Button
                variant="primary"
                leftIcon={<PlusIcon />}
                onClick={() =>
                  setShowVisitModal(true)
                }
              >
                {t("actions.createVisit")}
              </Button>
            </Can>
          )}

          <Can permission={PERMISSIONS.APPOINTMENTS.EDIT}>
            <div
              className={
                styles.moreWrapper
              }
              ref={moreRef}
            >
              <Button
                variant="ghost"
                size="icon"
                onClick={() => {
                  setShowMoreMenu(
                    (prev) => !prev,
                  );

                  setShowStatusMenu(
                    false,
                  );
                }}
                aria-label={t(
                  "actions.moreAppointmentActions",
                )}
                aria-haspopup="menu"
                aria-expanded={
                  showMoreMenu
                }
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <circle
                    cx="12"
                    cy="5"
                    r="2"
                  />
                  <circle
                    cx="12"
                    cy="12"
                    r="2"
                  />
                  <circle
                    cx="12"
                    cy="19"
                    r="2"
                  />
                </svg>
              </Button>

              {showMoreMenu && (
                <div
                  className={
                    styles.dropdownMenu
                  }
                  role="menu"
                >
                  {appointment.status ===
                    AppointmentStatus.SCHEDULED && (
                    <button
                      type="button"
                      className={
                        styles.dropdownItem
                      }
                      role="menuitem"
                      onClick={() => {
                        setShowMoreMenu(
                          false,
                        );

                        setShowEditModal(
                          true,
                        );
                      }}
                    >
                      {t(
                        "actions.editAppointment",
                      )}
                    </button>
                  )}

                  <Can permission={PERMISSIONS.APPOINTMENTS.DELETE}>
                    <button
                      type="button"
                      className={
                        styles.dropdownItemDestructive
                      }
                      onClick={() => {
                        setShowMoreMenu(
                          false,
                        );

                        setShowDeleteDialog(
                          true,
                        );
                      }}
                      role="menuitem"
                    >
                      {t(
                        "actions.deleteAppointment",
                      )}
                    </button>
                  </Can>
                </div>
              )}
            </div>
          </Can>
        </div>
      </header>

      <Card
        className={styles.mainCard}
      >
        <h2
          className={styles.cardTitle}
        >
          {t("information.title")}
        </h2>

        <div
          className={styles.cardGrid}
        >
          <div
            className={
              styles.patientHighlight
            }
          >
            <div
              className={
                styles.patientHeader
              }
            >
              <div
                className={
                  styles.patientAvatar
                }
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
                >
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle
                    cx="12"
                    cy="7"
                    r="4"
                  />
                </svg>
              </div>

              <div>
                <span
                  className={styles.label}
                >
                  {t("information.patient")}
                </span>

                <p
                  className={
                    styles.patientName
                  }
                >
                  {patient?.fullName}
                </p>
              </div>
            </div>

            {patient?.id && (
              <button
                type="button"
                className={styles.viewLink}
                onClick={() =>
                  navigate(
                    `/patients/${patient.id}`,
                  )
                }
              >
                {t(
                  "information.viewPatientProfile",
                )}
              </button>
            )}
          </div>

          <div
            className={styles.infoBlock}
          >
            <span
              className={styles.label}
            >
              {t("information.date")}
            </span>

            <p className={styles.value}>
              {appointment.formattedDate}
            </p>
          </div>

          <div
            className={styles.infoBlock}
          >
            <span
              className={styles.label}
            >
              {t("information.time")}
            </span>

            <p className={styles.value}>
              {appointment.formattedTime}
            </p>
          </div>

          <div
            className={styles.infoBlock}
          >
            <span
              className={styles.label}
            >
              {t("information.reason")}
            </span>

            <p className={styles.value}>
              {appointment.reason ||
                t(
                  "information.defaultReason",
                )}
            </p>
          </div>

          <div
            className={styles.infoBlock}
          >
            <span
              className={styles.label}
            >
              {t("information.notes")}
            </span>

            <p
              className={`${styles.value} ${styles.notes}`}
            >
              {appointment.notes ||
                t(
                  "information.noNotes",
                )}
            </p>
          </div>
        </div>

        {appointment.updatedAt && (
          <div
            className={
              styles.cardFooter
            }
          >
            <div
              className={
                styles.footerItem
              }
            >
              <span
                className={
                  styles.footerLabel
                }
              >
                {t(
                  "information.lastUpdated",
                )}
              </span>

              <span
                className={
                  styles.footerValue
                }
              >
                {appointment.updatedAt}
              </span>
            </div>
          </div>
        )}
      </Card>

      <Card
        className={styles.tabsCard}
      >
        <Tabs
          tabs={tabs}
          defaultTab="visit"
        />
      </Card>

      <CreateVisitModal
        open={showVisitModal}
        onClose={() =>
          setShowVisitModal(false)
        }
        appointmentId={
          appointment.id
        }
        patient={patient}
        appointment={appointment}
        onSuccess={async () => {
          await refetch();
        }}
      />

      <EditAppointmentModal
        open={showEditModal}
        onClose={() =>
          setShowEditModal(false)
        }
        appointment={appointment}
        onSubmit={updateAppointment}
        isSubmitting={updating}
      />

      <ConfirmDialog
        open={showDeleteDialog}
        onClose={() =>
          setShowDeleteDialog(false)
        }
        onConfirm={async () => {
          const deleted =
            await handleDelete();

          if (deleted) {
            navigate("/appointments");
          }
        }}
        title={t(
          "deleteDialog.title",
        )}
        description={t(
          "deleteDialog.description",
        )}
        confirmText={t(
          "deleteDialog.confirm",
        )}
        cancelText={t(
          "deleteDialog.cancel",
        )}
        loading={deleting}
      />
    </div>
  );
}

function PlusIcon() {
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

function PrintIcon() {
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
      <path d="M6 9V2h12v7" />
      <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
      <path d="M6 14h12v8H6z" />
    </svg>
  );
}