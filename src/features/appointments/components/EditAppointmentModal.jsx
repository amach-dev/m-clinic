import { useEffect, useMemo, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslation } from "react-i18next";

import Modal from "../../../components/ui/Modal";
import Button from "../../../components/ui/Button";
import Alert from "../../../components/ui/Alert";
import Form, {
  FormInput,
  FormRow,
  FormTextarea,
} from "../../../components/ui/Form";

import { createAppointmentSchema } from "../../../schemas/appointmentSchema";
import styles from "./EditAppointmentModal.module.css";

function getLocalDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getLocalTimeKey(date) {
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");

  return `${hours}:${minutes}`;
}

export default function EditAppointmentModal({
  open,
  onClose,
  appointment,
  onSubmit,
  isSubmitting,
}) {
  const { t } = useTranslation("appointments");

  const [apiError, setApiError] = useState(null);

  const today = new Date();
  const todayDateKey = getLocalDateKey(today);
  const todayTimeKey = getLocalTimeKey(today);

  const appointmentSchema = useMemo(
    () => createAppointmentSchema(t),
    [t],
  );

  const methods = useForm({
    resolver: zodResolver(appointmentSchema),
    defaultValues: {
      appointmentDate: "",
      appointmentTime: "",
      reason: "",
      notes: "",
    },
  });

  const { reset, watch, handleSubmit } = methods;

  const selectedDate = watch("appointmentDate");

  useEffect(() => {
    if (!open || !appointment) return;

    setApiError(null);

    reset({
      appointmentDate: appointment.appointmentDate || "",
      appointmentTime: appointment.appointmentTime || "",
      reason: appointment.reason || "",
      notes: appointment.notes || "",
    });
  }, [open, appointment, reset]);

  async function handleFormSubmit(data) {
    setApiError(null);

    try {
      const payload = {
        appointmentDate: data.appointmentDate,
        appointmentTime: data.appointmentTime,
        reason: data.reason,
        notes: data.notes || "",
      };

      await onSubmit(payload);

      reset();
      onClose();
    } catch (err) {
      setApiError(
        err?.message || t("modal.errors.update"),
      );
    }
  }

  function handleClose() {
    if (isSubmitting) return;

    setApiError(null);
    reset();
    onClose();
  }

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={t("actions.editAppointment")}
      size="md"
      footer={
        <>
          <Button
            variant="secondary"
            onClick={handleClose}
            disabled={isSubmitting}
          >
            {t("modal.actions.cancel")}
          </Button>

          <Button
            variant="primary"
            onClick={handleSubmit(handleFormSubmit)}
            loading={isSubmitting}
          >
            {t("editModal.actions.update")}
          </Button>
        </>
      }
    >
      {apiError && (
        <div className={styles.alertWrap}>
          <Alert variant="danger" title={t("modal.errors.title")}>
            {apiError}
          </Alert>
        </div>
      )}

      <FormProvider {...methods}>
        <Form onSubmit={handleFormSubmit}>
          <FormInput
            name="appointmentTime"
            label={t("modal.form.time.label")}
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
            label={t("modal.form.date.label")}
            type="date"
            min={todayDateKey}
            required
          />

          <FormRow>
            <FormInput
              name="reason"
              label={t("modal.form.reason.label")}
              placeholder={t("modal.form.reason.placeholder")}
              required
            />
          </FormRow>

          <FormRow>
            <FormTextarea
              name="notes"
              label={t("modal.form.notes.label")}
              placeholder={t("modal.form.notes.placeholder")}
              rows={3}
            />
          </FormRow>
        </Form>
      </FormProvider>
    </Modal>
  );
}