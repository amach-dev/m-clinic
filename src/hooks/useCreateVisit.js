import { useRef, useState } from "react";
import * as visitService from "../services/visitService";

const emptyPrescription = {
  medicineName: "",
  dosage: "",
  frequency: "",
  duration: "",
  quantity: 1,
  instructions: "",
};

const emptyLabOrder = {
  testName: "",
  instructions: "",
  external: true,
};

export default function useCreateVisit() {
  /*
   * ============================================
   * STATE
   * ============================================
   */

  const [currentStep, setCurrentStep] = useState(1);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const submissionInProgress = useRef(false);

  const [diagnosis, setDiagnosis] = useState("");
  const [notes, setNotes] = useState("");

  const [labOrders, setLabOrders] = useState([]);

  const [prescriptions, setPrescriptions] = useState([]);

  const [amount, setAmount] = useState("");

  /*
   * ============================================
   * HELPERS
   * ============================================
   */

  const clearError = () => {
    setError(null);
  };

  const normalizeText = (value) => {
    return typeof value === "string" ? value.trim() : "";
  };

  /*
   * ============================================
   * STEP 1 — CONSULTATION
   * ============================================
   */

  const handleLabChange = (index, field, value) => {
    setLabOrders((prev) => {
      const updated = [...prev];

      updated[index] = {
        ...updated[index],
        [field]: value,
      };

      return updated;
    });

    clearError();
  };

  const addLabOrder = () => {
    setLabOrders((prev) => [...prev, { ...emptyLabOrder }]);

    clearError();
  };

  const removeLabOrder = (index) => {
    setLabOrders((prev) => prev.filter((_, i) => i !== index));

    clearError();
  };

  /*
   * ============================================
   * STEP 2 — PRESCRIPTION
   * ============================================
   */

  const handleMedChange = (index, field, value) => {
    setPrescriptions((prev) => {
      const updated = [...prev];

      updated[index] = {
        ...updated[index],
        [field]: value,
      };

      return updated;
    });

    clearError();
  };

  const addMedication = () => {
    setPrescriptions((prev) => [...prev, { ...emptyPrescription }]);

    clearError();
  };

  const removeMedication = (index) => {
    setPrescriptions((prev) => prev.filter((_, i) => i !== index));

    clearError();
  };

  /*
   * ============================================
   * VALIDATION
   * ============================================
   */

  const validateConsultationStep = () => {
    if (!normalizeText(diagnosis)) {
      return "Diagnosis is required.";
    }

    if (normalizeText(diagnosis).length < 2) {
      return "Diagnosis must contain at least 2 characters.";
    }

    /*
     * Ignore completely empty lab rows.
     * Partially completed rows must be valid.
     */
    for (const lab of labOrders) {
      const testName = normalizeText(lab.testName);
      const instructions = normalizeText(lab.instructions);

      const isEmpty = !testName && !instructions;

      if (isEmpty) {
        continue;
      }

      if (!testName) {
        return "Laboratory test name is required.";
      }
    }

    return null;
  };

  const validatePrescriptionStep = () => {
    /*
     * No prescription is perfectly valid.
     *
     * Completely empty rows are ignored.
     * Partially filled rows must be completed.
     */

    for (const med of prescriptions) {
      const medicineName = normalizeText(med.medicineName);
      const dosage = normalizeText(med.dosage);
      const frequency = normalizeText(med.frequency);
      const duration = normalizeText(med.duration);
      const instructions = normalizeText(med.instructions);

      const isEmpty =
        !medicineName && !dosage && !frequency && !duration && !instructions;

      if (isEmpty) {
        continue;
      }

      if (!medicineName) {
        return "Medicine name is required.";
      }

      if (!dosage) {
        return `Dosage is missing for ${medicineName}.`;
      }

      if (!frequency) {
        return `Frequency is missing for ${medicineName}.`;
      }
    }

    return null;
  };

  const validateBillingStep = () => {
    if (amount === "" || amount === null || amount === undefined) {
      return "Consultation fee is required.";
    }

    const numericAmount = Number(amount);

    if (Number.isNaN(numericAmount)) {
      return "Consultation fee must be a valid number.";
    }

    if (numericAmount < 0) {
      return "Consultation fee must be 0 or greater.";
    }

    return null;
  };

  /*
   * ============================================
   * STEP NAVIGATION
   * ============================================
   */

  const validateCurrentStep = () => {
    let validationError = null;

    switch (currentStep) {
      case 1:
        validationError = validateConsultationStep();
        break;

      case 2:
        validationError = validatePrescriptionStep();
        break;

      case 3:
        validationError = validateBillingStep();
        break;

      default:
        validationError = null;
    }

    if (validationError) {
      setError(validationError);
      return false;
    }

    setError(null);
    return true;
  };

  const nextStep = () => {
    if (!validateCurrentStep()) {
      return false;
    }

    setCurrentStep((prev) => Math.min(prev + 1, 3));

    setError(null);

    return true;
  };

  const previousStep = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));

    setError(null);
  };

  const goToStep = (step) => {
    /*
     * Don't allow jumping outside the wizard.
     */
    if (step < 1 || step > 3) {
      return;
    }

    /*
     * Allow going backward freely.
     */
    if (step < currentStep) {
      setCurrentStep(step);
      setError(null);
      return;
    }

    /*
     * When moving forward, validate
     * the current step first.
     */
    if (step > currentStep) {
      if (!validateCurrentStep()) {
        return;
      }
    }

    setCurrentStep(step);
    setError(null);
  };

  /*
   * ============================================
   * DATA PREPARATION
   * ============================================
   */

  const getValidLabOrders = () => {
    return labOrders
      .filter((lab) => {
        const testName = normalizeText(lab.testName);
        const instructions = normalizeText(lab.instructions);

        return testName || instructions;
      })
      .map((lab) => ({
        testName: normalizeText(lab.testName),
        instructions: normalizeText(lab.instructions),
        external: lab.external !== false,
      }));
  };

  const getValidPrescriptions = () => {
    return prescriptions
      .filter((med) => {
        const medicineName = normalizeText(med.medicineName);
        const dosage = normalizeText(med.dosage);
        const frequency = normalizeText(med.frequency);
        const duration = normalizeText(med.duration);
        const instructions = normalizeText(med.instructions);

        return medicineName || dosage || frequency || duration || instructions;
      })
      .map((med) => ({
        medicineName: normalizeText(med.medicineName),
        dosage: normalizeText(med.dosage),
        frequency: normalizeText(med.frequency),
        duration: normalizeText(med.duration),
        quantity: String(med.quantity ?? ""),
        instructions: normalizeText(med.instructions),
      }));
  };

  /*
   * ============================================
   * FINAL SUBMISSION
   * ============================================
   */

  const createVisit = async ({ appointmentId }) => {
    /*
     * Validate all steps before submitting.
     * This protects us even if the user reached
     * the final step through another path.
     */

    const consultationError = validateConsultationStep();

    if (consultationError) {
      setCurrentStep(1);
      setError(consultationError);
      throw new Error(consultationError);
    }

    const prescriptionError = validatePrescriptionStep();

    if (prescriptionError) {
      setCurrentStep(2);
      setError(prescriptionError);
      throw new Error(prescriptionError);
    }

    const billingError = validateBillingStep();

    if (billingError) {
      setCurrentStep(3);
      setError(billingError);
      throw new Error(billingError);
    }

    if (submissionInProgress.current) {
      return null;
    }

    submissionInProgress.current = true;
    setIsSubmitting(true);
    setError(null);

    try {
      const payload = {
        appointmentId,

        diagnosis: normalizeText(diagnosis),
        notes: normalizeText(notes),

        labOrders: getValidLabOrders(),

        prescriptions: getValidPrescriptions(),

        amount: Number(amount),
      };

      const result = await visitService.processNewVisit(payload);

      return result;
    } catch (err) {
      console.error("Error creating visit:", err);

      setError(err?.message || "Failed to create visit.");

      throw err;
    } finally {
      submissionInProgress.current = false;
      setIsSubmitting(false);
    }
  };

  /*
   * ============================================
   * RESET
   * ============================================
   */

  const resetForm = () => {
    setCurrentStep(1);

    setDiagnosis("");
    setNotes("");

    setLabOrders([]);

    setPrescriptions([]);

    setAmount("");

    setError(null);
  };

  /*
   * ============================================
   * RETURN
   * ============================================
   */

  return {
    /*
     * Wizard
     */
    currentStep,
    nextStep,
    previousStep,
    goToStep,

    /*
     * Submission
     */
    createVisit,
    isSubmitting,
    error,

    /*
     * Consultation
     */
    diagnosis,
    notes,

    setDiagnosis,
    setNotes,

    /*
     * Laboratory
     */
    labOrders,

    handleLabChange,
    addLabOrder,
    removeLabOrder,

    /*
     * Prescription
     */
    prescriptions,

    handleMedChange,
    addMedication,
    removeMedication,

    /*
     * Billing
     */
    amount,
    setAmount,

    /*
     * General
     */
    resetForm,
    clearError,
  };
}
