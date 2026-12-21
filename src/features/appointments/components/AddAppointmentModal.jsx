import { useEffect, useState, useMemo, useRef } from "react";
import { useTranslation } from "react-i18next";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import Modal from "../../../components/ui/Modal";
import Button from "../../../components/ui/Button";
import Alert from "../../../components/ui/Alert";

import Form, {
  FormInput,
  FormRow,
  FormTextarea,
} from "../../../components/ui/Form";
import SearchableSelect from "../../../components/ui/SearchableSelect";

import { createAppointmentSchema } from "../../../schemas/appointmentSchema";
import useDoctorOptions from "../../../hooks/useDoctorOptions";
import { getPatientOptions } from "../../../services/patientService";
import { getClinicDateOnly, getClinicTimeOnly } from "../../../utils/dateUtils";
import styles from "./AddAppointmentModal.module.css";


export default function AddAppointmentModal({
  open,
  onClose,
  onSubmit,
  isSubmitting,
  defaultDate,
}) {
  const { t } = useTranslation("appointments");

  const appointmentSchema = useMemo(
    () => createAppointmentSchema(t),
    [t],
  );

  const [apiError, setApiError] = useState(null);

  const todayDateKey = getClinicDateOnly();
  const todayTimeKey = getClinicTimeOnly();

  const methods = useForm({
    resolver: zodResolver(appointmentSchema),

    defaultValues: {
      patientId: "",
      doctorId: "",
      patientSearch: "",
      doctorSearch: "",
      appointmentDate:
        defaultDate || todayDateKey,
      appointmentTime: "09:00",
      reason: "",
      notes: "",
    },
  });

  const [patientOptions, setPatientOptions] = useState([]);
  const [loadingPatients, setLoadingPatients] = useState(false);
  const [patientOptionsError, setPatientOptionsError] = useState(null);
  const patientOptionsLoadedRef = useRef(false);
  const patientSearch = methods.watch("patientSearch");

  useEffect(() => {
    if (!open) return;

    methods.reset({
      patientId: "",
      doctorId: "",
      patientSearch: "",
      doctorSearch: "",
      appointmentDate: defaultDate || todayDateKey,
      appointmentTime: "09:00",
      reason: "",
      notes: "",
    });
    setApiError(null);
  }, [open, defaultDate, todayDateKey, methods.reset]);

  useEffect(() => {
    if (!open) {
      patientOptionsLoadedRef.current = false;
      setPatientOptions([]);
      setLoadingPatients(false);
      setPatientOptionsError(null);
      return undefined;
    }

    let active = true;
    const search = String(patientSearch ?? "").trim();

    // Block the initial load, while keeping the search field usable for later queries.
    if (!patientOptionsLoadedRef.current) {
      setLoadingPatients(true);
    }

    const timeoutId = window.setTimeout(async () => {
      setLoadingPatients(true);
      setPatientOptionsError(null);
      setPatientOptions([]);

      try {
        const options = await getPatientOptions(search);

        if (!active) return;

        setPatientOptions(options);
        patientOptionsLoadedRef.current = true;
      } catch (error) {
        if (!active) return;

        const detail = error.response?.data?.detail;
        setPatientOptionsError(
          typeof detail === "string"
            ? detail
            : Array.isArray(detail)
              ? detail.map((item) => item.msg).join(", ")
              : error.message || "Failed to load patient options.",
        );
      } finally {
        if (active) setLoadingPatients(false);
      }
    }, search ? 250 : 0);

    return () => {
      active = false;
      window.clearTimeout(timeoutId);
    };
  }, [open, patientSearch]);

  const selectedDate = methods.watch(
    "appointmentDate",
  );


  const doctorSearch = methods.watch("doctorSearch");
  const selectedDoctorId = methods.watch("doctorId");

  const {
    doctorOptions,
    loadedAppointmentDate,
    loadingDoctors,
    doctorOptionsError,
  } = useDoctorOptions(open, selectedDate);

  const doctorOptionsReady =
    Boolean(selectedDate) &&
    loadedAppointmentDate === selectedDate &&
    !loadingDoctors &&
    !doctorOptionsError;

  useEffect(() => {
    if (
      !open ||
      !doctorOptionsReady ||
      !selectedDoctorId
    ) {
      return;
    }

    const doctorIsAvailable = doctorOptions.some(
      (option) =>
        String(option.value) === String(selectedDoctorId),
    );

    if (!doctorIsAvailable) {
      methods.setValue("doctorId", "", {
        shouldValidate: true,
      });
      methods.setValue("doctorSearch", "");
    }
  }, [
    open,
    doctorOptionsReady,
    doctorOptions,
    selectedDoctorId,
    methods.setValue,
  ]);

  const patientId = methods.watch("patientId");

  async function handleFormSubmit(data) {
    setApiError(null);

    try {
      if (loadingPatients) return;
      if (patientOptionsError) {
        setApiError(patientOptionsError);
        return;
      }
      const selectedPatient =
        patientOptions.find(
          (option) =>
            option.label
              .toLowerCase() ===
            (data.patientSearch || "")
              .trim()
              .toLowerCase(),
        );

      const finalPatientId =
        data.patientId ||
        selectedPatient?.value ||
        "";

      if (!finalPatientId) {
        methods.setError(
          "patientSearch",
          {
            type: "manual",
            message: t(
              "modal.validation.patientRequired",
            ),
          },
        );

        return;
      }

      const payload = {
        ...data,
        patientId: finalPatientId,
      };

      if (doctorOptionsError) {
        setApiError(doctorOptionsError);
        return;
      }

      if (!doctorOptionsReady) return;

      await onSubmit(payload);

      methods.reset();
      onClose();
    } catch (err) {
      setApiError(
        err?.message ||
          t("modal.errors.save"),
      );
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={t("modal.title")}
      size="md"
      footer={
        <>
          <Button
            variant="secondary"
            onClick={onClose}
            disabled={isSubmitting}
          >
            {t("modal.actions.cancel")}
          </Button>

          <Button
            variant="primary"
            onClick={methods.handleSubmit(
              handleFormSubmit,
            )}
            disabled={
              loadingPatients ||
              !!patientOptionsError ||
              !doctorOptionsReady ||
              doctorOptions.length === 0
            }
            loading={isSubmitting}
          >
            {t("modal.actions.schedule")}
          </Button>
        </>
      }
    >
      {(apiError || doctorOptionsError || patientOptionsError) && (
        <div className={styles.alertWrap}>
          <Alert
            variant="danger"
            title={t("modal.errors.title")}
          >
            {apiError || doctorOptionsError || patientOptionsError}
          </Alert>
        </div>
      )}

      <FormProvider {...methods}>
        <Form onSubmit={handleFormSubmit}>
          {/* Patient and doctor selection */}
          <FormRow>
            <div className={styles.patientDoctorRow}>
              <div>
                <SearchableSelect
                  label={t("modal.form.patient.label")}
                  placeholder={t("modal.form.patient.placeholder")}
                  options={patientOptions}
                  searchValue={patientSearch || ""}
                  selectedValue={patientId}
                  disabled={!patientOptionsLoadedRef.current && loadingPatients}
                  onSearchChange={(value) => {
                    methods.setValue("patientSearch", value, {
                      shouldValidate: true,
                    });
                    methods.setValue("patientId", "", {
                      shouldValidate: false,
                    });
                    methods.clearErrors("patientSearch");
                  }}
                  onSelect={(option) => {
                    methods.setValue("patientSearch", option.label);
                    methods.setValue("patientId", option.value, {
                      shouldValidate: true,
                    });
                    methods.clearErrors("patientSearch");
                  }}
                  error={methods.formState.errors.patientSearch?.message}
                  required
                />
                <FormInput name="patientId" type="hidden" />
              </div>

              <div>
                <SearchableSelect
                  label={t("modal.form.doctor.label")}
                  placeholder={
                    loadingDoctors
                      ? t("modal.form.doctor.loading")
                      : t("modal.form.doctor.placeholder")
                  }
                  options={doctorOptions}
                  searchValue={doctorSearch || ""}
                  selectedValue={selectedDoctorId}
                  showOptionsOnFocus
                  emptyMessage={t(doctorOptions.length === 0
                    ? "modal.form.doctor.noneAvailable"
                    : "modal.form.doctor.noMatch")}
                  onSearchChange={(value) => {
                    methods.setValue("doctorSearch", value);
                    methods.setValue("doctorId", "", {
                      shouldValidate: false,
                    });
                    methods.clearErrors("doctorId");
                  }}
                  onSelect={(option) => {
                    methods.setValue("doctorSearch", option.label);
                    methods.setValue("doctorId", option.value, {
                      shouldValidate: true,
                    });
                    methods.clearErrors("doctorId");
                  }}
                  getOptionDescription={(option) =>
                    option.specialization
                      ? t("modal.form.doctor.specialization", {
                          specialization: option.specialization,
                        })
                      : t("modal.form.doctor.noSpecialization")
                  }
                  disabled={loadingDoctors || !!doctorOptionsError}
                  error={methods.formState.errors.doctorId?.message}
                  required
                />
                <FormInput name="doctorId" type="hidden" />
              </div>
            </div>
          </FormRow>

          <FormInput
            name="appointmentTime"
            label={t(
              "modal.form.time.label",
            )}
            type="time"
            step="1800"
            min={
              selectedDate === todayDateKey
                ? todayTimeKey
                : undefined
            }
            required
          />

          <FormInput
            name="appointmentDate"
            label={t(
              "modal.form.date.label",
            )}
            type="date"
            min={todayDateKey}
            required
          />

          <FormRow>
            <FormInput
              name="reason"
              label={t(
                "modal.form.reason.label",
              )}
              placeholder={t(
                "modal.form.reason.placeholder",
              )}
            />
          </FormRow>

          <FormRow>
            <FormTextarea
              name="notes"
              label={t(
                "modal.form.notes.label",
              )}
              placeholder={t(
                "modal.form.notes.placeholder",
              )}
              rows={3}
            />
          </FormRow>
        </Form>
      </FormProvider>
    </Modal>
  );
}