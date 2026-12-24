import { useState } from "react";
import { useTranslation } from "react-i18next";

import Modal from "../../../components/ui/Modal";
import Button from "../../../components/ui/Button";
import Input from "../../../components/ui/Input";
import Textarea from "../../../components/ui/Textarea";
import Divider from "../../../components/ui/Divider";
import Alert from "../../../components/ui/Alert";

import useCreateVisit from "../../../hooks/useCreateVisit";
import { useSettingsContext } from "../../../context/SettingsContext";
import { printPrescription } from "../print/printPrescription";
import { printLabRequest } from "../print/printLabRequest";
import LabRequestPrintLayoutModal from "./LabRequestPrintLayoutModal";

import styles from "./CreateVisitModal.module.css";

export default function CreateVisitModal({
  open,
  onClose,
  appointmentId,
  patient,
  appointment,
  onSuccess,
}) {
  const { t } = useTranslation("appointments");
  const { settings } = useSettingsContext();

  const resolvedClinicName = settings.clinicName || "clinic";
  const resolvedClinicLogo = settings.clinicLogo || "";
  const resolvedClinicPhone = settings.clinicPhone || "";
  const resolvedClinicPhone2 = settings.clinicPhone2 || "";
  const resolvedClinicSlogan = settings.clinicSlogan || "";
  const doctorName = appointment?.doctor?.fullName || "";
  const doctorSpecialty = appointment?.doctor?.specialization || "";
  const resolvedClinicAddress = settings.clinicAddress || "";

  const [completed, setCompleted] = useState(false);
  const [printLayoutOpen, setPrintLayoutOpen] = useState(false);

  const {
    currentStep,

    nextStep,
    previousStep,

    createVisit,

    isSubmitting,
    error,

    diagnosis,
    notes,

    setDiagnosis,
    setNotes,

    labOrders,
    handleLabChange,
    addLabOrder,
    removeLabOrder,

    prescriptions,
    handleMedChange,
    addMedication,
    removeMedication,

    amount,
    setAmount,

    resetForm,
    clearError,
  } = useCreateVisit();

  /*
   * ============================================
   * DERIVED DATA
   * ============================================
   */

  const validLabOrders = labOrders.filter((lab) =>
    lab.testName?.trim(),
  );

  const validPrescriptions = prescriptions.filter((med) =>
    med.medicineName?.trim(),
  );

  /*
   * ============================================
   * CLOSE
   * ============================================
   */

  const handleClose = () => {
    if (isSubmitting) return;

    setPrintLayoutOpen(false);
    setCompleted(false);
    resetForm();
    onClose();
  };

  /*
   * ============================================
   * SUBMIT
   * ============================================
   */

  const handleSubmit = async () => {
    try {
      const result = await createVisit({
        appointmentId,
      });

      // The hook returns null when another submission is already in progress.
      // Do not show the success state unless the API actually completed the visit.
      if (result === null) {
        return;
      }

      setCompleted(true);

      onSuccess?.(result);
    } catch {
      // Error is handled by the hook.
    }
  };

  /*
   * ============================================
   * PRINT LAB REQUEST
   * ============================================
   */

  const handlePrintLabRequest = () => {
    clearError();
    setPrintLayoutOpen(true);
  };

  const confirmPrintLabRequest = (labPages) => {
    try {
      clearError();

      printLabRequest({
        patient,
        completedAt: appointment?.completedAt,
        labOrders: validLabOrders,
        clinicName: resolvedClinicName,
        clinicSlogan: resolvedClinicSlogan,
        clinicPhone: resolvedClinicPhone,
        clinicPhone2: resolvedClinicPhone2,
        clinicAddress: resolvedClinicAddress,
        doctorName,
        doctorSpecialty,
        clinicLogo: resolvedClinicLogo,
        labPages,
      });
      setPrintLayoutOpen(false);
    } catch (err) {
      console.error("Error printing lab request:", err);
    }
  };

  /*
   * ============================================
   * PRINT PRESCRIPTION
   * ============================================
   */

  const handlePrintPrescription = () => {
    try {
      clearError();

      printPrescription({
        patient,
        completedAt: appointment?.completedAt,
        prescriptions: validPrescriptions,
        clinicName: resolvedClinicName,
        clinicLogo: resolvedClinicLogo,
        clinicPhone: resolvedClinicPhone,
        clinicPhone2: resolvedClinicPhone2,
        clinicSlogan: resolvedClinicSlogan,
        doctorName,
        doctorSpecialty,
        clinicAddress: resolvedClinicAddress,
      });
    } catch (err) {
      console.error("Error printing prescription:", err);
    }
  };

  /*
   * ============================================
   * FOOTER
   * ============================================
   */

  const footer = completed ? (
    <Button variant="primary" onClick={handleClose}>
      {t("visit.create.actions.done")}
    </Button>
  ) : (
    <>
      <Button
        variant="secondary"
        onClick={handleClose}
        disabled={isSubmitting}
      >
        {t("visit.create.actions.cancel")}
      </Button>

      {currentStep > 1 && (
        <Button
          variant="secondary"
          onClick={previousStep}
          disabled={isSubmitting}
        >
          {t("visit.create.actions.back")}
        </Button>
      )}

      {currentStep < 3 && (
        <Button
          variant="primary"
          onClick={nextStep}
          disabled={isSubmitting}
        >
          {t("visit.create.actions.continue")}
        </Button>
      )}

      {currentStep === 3 && (
        <Button
          variant="primary"
          onClick={handleSubmit}
          loading={isSubmitting}
        >
          {t("visit.create.actions.save")}
        </Button>
      )}
    </>
  );

  return (
    <>
      <Modal
      open={open}
      onClose={handleClose}
      closeOnEscape={!printLayoutOpen}
      closeOnOverlay={!printLayoutOpen}
      title={
        completed
          ? t("visit.create.completedTitle")
          : t("visit.create.title")
      }
      size="xl"
      footer={footer}
    >
      {/* =================================================
          COMPLETED STATE
      ================================================== */}

      {completed ? (
        <div className={styles.successState}>
          <div className={styles.successIcon}>
            <svg
              width="28"
              height="28"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M20 6L9 17l-5-5" />
            </svg>
          </div>

          <div className={styles.successContent}>
            <h2>{t("visit.create.success.title")}</h2>

            <p>{t("visit.create.success.description")}</p>
          </div>

          <div className={styles.printSection}>
            <div className={styles.printHeader}>
              <h3>{t("visit.create.print.title")}</h3>

              <p>{t("visit.create.print.description")}</p>
            </div>

            <div className={styles.printActions}>
              {validPrescriptions.length > 0 && (
                <Button
                  variant="secondary"
                  onClick={handlePrintPrescription}
                >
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
                    <path d="M6 9V2h12v7" />
                    <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
                    <path d="M6 14h12v8H6z" />
                  </svg>

                  {t("visit.create.print.prescription")}
                </Button>
              )}

              {validLabOrders.length > 0 && (
                <Button
                  variant="secondary"
                  onClick={handlePrintLabRequest}
                >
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
                    <path d="M6 9V2h12v7" />
                    <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
                    <path d="M6 14h12v8H6z" />
                  </svg>

                  {t("visit.create.print.labRequest")}
                </Button>
              )}
            </div>
          </div>

          <div className={styles.successSummary}>
            <div>
              <span>{t("visit.create.summary.diagnosis")}</span>
              <strong>{diagnosis}</strong>
            </div>

            <div>
              <span>{t("visit.create.summary.laboratoryTests")}</span>
              <strong>{validLabOrders.length}</strong>
            </div>

            <div>
              <span>{t("visit.create.summary.medications")}</span>
              <strong>{validPrescriptions.length}</strong>
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* =================================================
              ERROR
          ================================================== */}

          {error && (
            <div className={styles.errorWrapper}>
              <Alert
                variant="danger"
                title={t("visit.create.errors.unableToCreate")}
              >
                {error}
              </Alert>
            </div>
          )}

          {/* =================================================
              PATIENT CONTEXT
          ================================================== */}

          <div className={styles.patientHeader}>
            <div className={styles.patientAvatar}>
              {patient?.fullName?.charAt(0)?.toUpperCase() || "P"}
            </div>

            <div className={styles.patientInfo}>
              <span className={styles.patientLabel}>
                {t("visit.create.patient.label")}
              </span>

              <strong className={styles.patientName}>
                {patient?.fullName ||
                  t("visit.create.patient.unknown")}
              </strong>
            </div>

            {appointment?.formattedDate && (
              <div className={styles.appointmentInfo}>
                <span>{appointment.formattedDate}</span>

                {appointment.formattedTime && (
                  <span>{appointment.formattedTime}</span>
                )}
              </div>
            )}
          </div>

          {/* =================================================
              WIZARD HEADER
          ================================================== */}

          <div className={styles.stepper}>
            <div
              className={`${styles.step} ${
                currentStep >= 1 ? styles.active : ""
              }`}
            >
              <span className={styles.stepNumber}>1</span>

              <span className={styles.stepLabel}>
                {t("visit.create.steps.consultation")}
              </span>
            </div>

            <div
              className={`${styles.stepLine} ${
                currentStep >= 2 ? styles.completed : ""
              }`}
            />

            <div
              className={`${styles.step} ${
                currentStep >= 2 ? styles.active : ""
              }`}
            >
              <span className={styles.stepNumber}>2</span>

              <span className={styles.stepLabel}>
                {t("visit.create.steps.prescription")}
              </span>
            </div>

            <div
              className={`${styles.stepLine} ${
                currentStep >= 3 ? styles.completed : ""
              }`}
            />

            <div
              className={`${styles.step} ${
                currentStep >= 3 ? styles.active : ""
              }`}
            >
              <span className={styles.stepNumber}>3</span>

              <span className={styles.stepLabel}>
                {t("visit.create.steps.billing")}
              </span>
            </div>
          </div>

          {/* =================================================
              STEP 1 — CONSULTATION
          ================================================== */}

          {currentStep === 1 && (
            <div className={styles.layout}>
              <div className={styles.section}>
                <div className={styles.sectionHeader}>
                  <div>
                    <h3>
                      {t("visit.create.consultation.title")}
                    </h3>

                    <p>
                      {t("visit.create.consultation.description")}
                    </p>
                  </div>
                </div>

                <Textarea
                  label={t("visit.create.consultation.diagnosis.label")}
                  placeholder={t(
                    "visit.create.consultation.diagnosis.placeholder",
                  )}
                  value={diagnosis}
                  onChange={(e) => {
                    setDiagnosis(e.target.value);
                    clearError();
                  }}
                  rows={3}
                />

                <Textarea
                  label={t("visit.create.consultation.notes.label")}
                  placeholder={t(
                    "visit.create.consultation.notes.placeholder",
                  )}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={4}
                />
              </div>

              <Divider
                label={t("visit.create.laboratory.title")}
                size="md"
              />

              <div className={styles.section}>
                <div className={styles.sectionHeader}>
                  <div>
                    <h3>{t("visit.create.laboratory.title")}</h3>

                    <p>
                      {t("visit.create.laboratory.description")}
                    </p>
                  </div>
                </div>

                {labOrders.length > 0 && (
                  <div className={styles.prescriptionList}>
                    {labOrders.map((lab, index) => (
                      <div
                        key={index}
                        className={styles.medRow}
                      >
                        <div className={styles.medIndex}>
                          {index + 1}
                        </div>

                        <div className={styles.medFields}>
                          <Input
                            label={t(
                              "visit.create.laboratory.testName.label",
                            )}
                            placeholder={t(
                              "visit.create.laboratory.testName.placeholder",
                            )}
                            value={lab.testName}
                            onChange={(e) =>
                              handleLabChange(
                                index,
                                "testName",
                                e.target.value,
                              )
                            }
                            fullWidth
                          />

                          <Input
                            label={t(
                              "visit.create.laboratory.instructions.label",
                            )}
                            placeholder={t(
                              "visit.create.laboratory.instructions.placeholder",
                            )}
                            value={lab.instructions}
                            onChange={(e) =>
                              handleLabChange(
                                index,
                                "instructions",
                                e.target.value,
                              )
                            }
                            fullWidth
                          />
                        </div>

                        <button
                          type="button"
                          className={styles.removeBtn}
                          onClick={() => removeLabOrder(index)}
                          aria-label={t(
                            "visit.create.laboratory.remove",
                          )}
                        >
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
                            <path d="M18 6L6 18M6 6l12 12" />
                          </svg>
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div className={styles.actionRow}>
                  <Button
                    variant="ghost"
                    onClick={addLabOrder}
                  >
                    + {t("visit.create.laboratory.add")}
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* =================================================
              STEP 2 — PRESCRIPTION
          ================================================== */}

          {currentStep === 2 && (
            <div className={styles.layout}>
              <div className={styles.section}>
                <div className={styles.sectionHeader}>
                  <div>
                    <h3>
                      {t("visit.create.prescription.title")}
                    </h3>

                    <p>
                      {t(
                        "visit.create.prescription.description",
                      )}
                    </p>
                  </div>
                </div>

                {prescriptions.length > 0 && (
                  <div className={styles.prescriptionList}>
                    {prescriptions.map((med, index) => (
                      <div
                        key={index}
                        className={styles.medRow}
                      >
                        <div className={styles.medIndex}>
                          {index + 1}
                        </div>

                        <div className={styles.medFields}>
                          <Input
                            label={t(
                              "visit.create.prescription.medicineName.label",
                            )}
                            placeholder={t(
                              "visit.create.prescription.medicineName.placeholder",
                            )}
                            value={med.medicineName}
                            onChange={(e) =>
                              handleMedChange(
                                index,
                                "medicineName",
                                e.target.value,
                              )
                            }
                            fullWidth
                          />

                          <div className={styles.medInline}>
                            <Input
                              label={t(
                                "visit.create.prescription.dosage.label",
                              )}
                              placeholder={t(
                                "visit.create.prescription.dosage.placeholder",
                              )}
                              value={med.dosage}
                              onChange={(e) =>
                                handleMedChange(
                                  index,
                                  "dosage",
                                  e.target.value,
                                )
                              }
                              fullWidth
                            />

                            <Input
                              label={t(
                                "visit.create.prescription.frequency.label",
                              )}
                              placeholder={t(
                                "visit.create.prescription.frequency.placeholder",
                              )}
                              value={med.frequency}
                              onChange={(e) =>
                                handleMedChange(
                                  index,
                                  "frequency",
                                  e.target.value,
                                )
                              }
                              fullWidth
                            />

                            <Input
                              label={t(
                                "visit.create.prescription.duration.label",
                              )}
                              placeholder={t(
                                "visit.create.prescription.duration.placeholder",
                              )}
                              value={med.duration}
                              onChange={(e) =>
                                handleMedChange(
                                  index,
                                  "duration",
                                  e.target.value,
                                )
                              }
                              fullWidth
                            />

                            <Input
                              label={t(
                                "visit.create.prescription.quantity.label",
                              )}
                              placeholder={t(
                                "visit.create.prescription.quantity.placeholder",
                              )}
                              type="number"
                              min="1"
                              step="1"
                              value={med.quantity ?? ""}
                              onChange={(e) =>
                                handleMedChange(
                                  index,
                                  "quantity",
                                  e.target.value,
                                )
                              }
                              fullWidth
                            />
                          </div>

                          <Input
                            label={t(
                              "visit.create.prescription.instructions.label",
                            )}
                            placeholder={t(
                              "visit.create.prescription.instructions.placeholder",
                            )}
                            value={med.instructions}
                            onChange={(e) =>
                              handleMedChange(
                                index,
                                "instructions",
                                e.target.value,
                              )
                            }
                            fullWidth
                          />
                        </div>

                        <button
                          type="button"
                          className={styles.removeBtn}
                          onClick={() => removeMedication(index)}
                          aria-label={t(
                            "visit.create.prescription.remove",
                          )}
                        >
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
                            <path d="M18 6L6 18M6 6l12 12" />
                          </svg>
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div className={styles.actionRow}>
                  <Button
                    variant="ghost"
                    onClick={addMedication}
                  >
                    + {t("visit.create.prescription.add")}
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* =================================================
              STEP 3 — BILLING
          ================================================== */}

          {currentStep === 3 && (
            <div className={styles.layout}>
              <div className={styles.section}>
                <div className={styles.sectionHeader}>
                  <div>
                    <h3>
                      {t("visit.create.billing.title")}
                    </h3>

                    <p>
                      {t("visit.create.billing.description")}
                    </p>
                  </div>
                </div>

                <div className={styles.summary}>
                  <div className={styles.summaryHeader}>
                    <h3>
                      {t("visit.create.summary.visitTitle")}
                    </h3>
                  </div>

                  <div className={styles.summaryRow}>
                    <span>
                      {t("visit.create.summary.diagnosis")}
                    </span>

                    <strong>{diagnosis}</strong>
                  </div>

                  <div className={styles.summaryRow}>
                    <span>
                      {t(
                        "visit.create.summary.laboratoryTests",
                      )}
                    </span>

                    <strong>{validLabOrders.length}</strong>
                  </div>

                  <div className={styles.summaryRow}>
                    <span>
                      {t("visit.create.summary.medications")}
                    </span>

                    <strong>{validPrescriptions.length}</strong>
                  </div>
                </div>

                <Divider
                  label={t("visit.create.billing.divider")}
                  size="md"
                />

                <Input
                  label={t(
                    "visit.create.billing.consultationFee.label",
                  )}
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder={t(
                    "visit.create.billing.consultationFee.placeholder",
                  )}
                  value={amount}
                  onChange={(e) => {
                    setAmount(e.target.value);
                    clearError();
                  }}
                  style={{
                    maxWidth: "220px",
                  }}
                />

                <p className={styles.billingHint}>
                  {t("visit.create.billing.hint")}
                </p>
              </div>
            </div>
          )}
        </>
      )}
      </Modal>
      {printLayoutOpen && (
        <LabRequestPrintLayoutModal
          open={printLayoutOpen}
          onClose={() => setPrintLayoutOpen(false)}
          labOrders={validLabOrders}
          onPrint={confirmPrintLabRequest}
        />
      )}
    </>
  );
}