import { useState,useMemo } from "react";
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

import { createAppointmentSchema } from "../../../schemas/appointmentSchema";
import styles from "./AddAppointmentModal.module.css";

// Pure UI helper for date formatting
function getLocalDateKey(date) {
  const year = date.getFullYear();
  const month = String(
    date.getMonth() + 1,
  ).padStart(2, "0");
  const day = String(
    date.getDate(),
  ).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getLocalTimeKey(date) {
  const hours = String(
    date.getHours(),
  ).padStart(2, "0");

  const minutes = String(
    date.getMinutes(),
  ).padStart(2, "0");

  return `${hours}:${minutes}`;
}

export default function AddAppointmentModal({
  open,
  onClose,
  onSubmit,
  isSubmitting,
  defaultDate,
  patientOptions,
}) {
  const { t } = useTranslation("appointments");

  const appointmentSchema = useMemo(
    () => createAppointmentSchema(t),
    [t],
  );

  const [apiError, setApiError] = useState(null);
  const [showSuggestions, setShowSuggestions] =
    useState(false);

  const today = new Date();

  const todayDateKey =
    getLocalDateKey(today);

  const todayTimeKey =
    getLocalTimeKey(today);

  const methods = useForm({
    resolver: zodResolver(appointmentSchema),

    defaultValues: {
      patientId: "",
      patientSearch: "",
      appointmentDate:
        defaultDate || todayDateKey,
      appointmentTime: "09:00",
      reason: "",
      notes: "",
    },
  });

  const selectedDate = methods.watch(
    "appointmentDate",
  );

  const patientSearch = methods.watch(
    "patientSearch",
  );

  const filteredPatients =
    patientOptions.filter((option) =>
      option.label
        .toLowerCase()
        .includes(
          (patientSearch || "").toLowerCase(),
        ),
    );

  function handleSelectPatient(option) {
    methods.setValue(
      "patientSearch",
      option.label,
      {
        shouldValidate: true,
      },
    );

    methods.setValue(
      "patientId",
      option.value,
      {
        shouldValidate: true,
      },
    );

    setShowSuggestions(false);
  }

  async function handleFormSubmit(data) {
    setApiError(null);

    try {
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
            loading={isSubmitting}
          >
            {t("modal.actions.schedule")}
          </Button>
        </>
      }
    >
      {apiError && (
        <div className={styles.alertWrap}>
          <Alert
            variant="danger"
            title={t("modal.errors.title")}
          >
            {apiError}
          </Alert>
        </div>
      )}

      <FormProvider {...methods}>
        <Form onSubmit={handleFormSubmit}>
          {/* Patient Search */}
          <div className={styles.suggestionWrapper}>
            <FormInput
              name="patientSearch"
              label={t(
                "modal.form.patient.label",
              )}
              placeholder={t(
                "modal.form.patient.placeholder",
              )}
              autoComplete="off"
              onFocus={() =>
                setShowSuggestions(true)
              }
              onChange={(event) => {
                methods.setValue(
                  "patientSearch",
                  event.target.value,
                  {
                    shouldValidate: true,
                  },
                );

                methods.setValue(
                  "patientId",
                  "",
                  {
                    shouldValidate: false,
                  },
                );

                setShowSuggestions(true);
              }}
              required
            />

            {showSuggestions &&
              patientSearch &&
              filteredPatients.length > 0 && (
                <div
                  className={
                    styles.suggestionList
                  }
                >
                  {filteredPatients
                    .slice(0, 8)
                    .map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() =>
                          handleSelectPatient(
                            option,
                          )
                        }
                        className={
                          styles.suggestionItem
                        }
                      >
                        {option.label}
                      </button>
                    ))}
                </div>
              )}
          </div>

          {/* Hidden database ID */}
          <FormInput
            name="patientId"
            type="hidden"
          />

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
              required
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