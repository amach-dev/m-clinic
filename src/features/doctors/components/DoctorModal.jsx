import { useEffect, useMemo, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslation } from "react-i18next";

import Alert from "../../../components/ui/Alert";
import Button from "../../../components/ui/Button";
import Form, { FormInput } from "../../../components/ui/Form";
import Modal from "../../../components/ui/Modal";
import { createDoctorSchema } from "../../../schemas/doctorSchema";

const EMPTY_VALUES = {
  fullName: "",
  specialization: "",
  licenseNumber: "",
  phone: "",
};

function getErrorMessage(error, fallback) {
  const detail = error.response?.data?.detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) {
    return detail.map((item) => item.msg).join(", ");
  }
  return error.message || fallback;
}

export default function DoctorModal({
  open,
  doctor,
  onClose,
  onSubmit,
  isSubmitting,
}) {
  const { t } = useTranslation("doctors");
  const [error, setError] = useState(null);
  const schema = useMemo(() => createDoctorSchema(t), [t]);
  const methods = useForm({
    resolver: zodResolver(schema),
    defaultValues: EMPTY_VALUES,
  });

  const { reset } = methods;

  useEffect(() => {
    if (!open) return;

    setError(null);
    reset(
      doctor
        ? {
            fullName: doctor.fullName ?? "",
            specialization: doctor.specialization ?? "",
            licenseNumber: doctor.licenseNumber ?? "",
            phone: doctor.phone ?? "",
          }
        : EMPTY_VALUES,
    );
  }, [open, doctor, reset]);

  async function handleSubmit(values) {
    setError(null);

    try {
      await onSubmit(values);
      methods.reset(EMPTY_VALUES);
      onClose();
    } catch (submitError) {
      setError(getErrorMessage(submitError, t("errors.save")));
    }
  }

  function handleClose() {
    if (isSubmitting) return;
    setError(null);
    methods.reset(EMPTY_VALUES);
    onClose();
  }

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={t(doctor ? "edit.title" : "create.title")}
      size="md"
      closeOnOverlay={!isSubmitting}
      closeOnEscape={!isSubmitting}
      footer={
        <>
          <Button
            variant="secondary"
            onClick={handleClose}
            disabled={isSubmitting}
          >
            {t("actions.cancel")}
          </Button>
          <Button
            variant="primary"
            onClick={methods.handleSubmit(handleSubmit)}
            loading={isSubmitting}
          >
            {t(doctor ? "actions.save" : "actions.create")}
          </Button>
        </>
      }
    >
      {error && (
        <div className="mb-4">
          <Alert variant="danger" title={t("errors.title")}>
            {error}
          </Alert>
        </div>
      )}
      <FormProvider {...methods}>
        <Form onSubmit={handleSubmit}>
          <FormInput
            name="fullName"
            label={t("fields.fullName")}
            autoComplete="name"
            maxLength={150}
            required
          />
          <FormInput
            name="specialization"
            label={t("fields.specialization")}
            maxLength={100}
            required
          />
          <FormInput
            name="licenseNumber"
            label={t("fields.licenseNumber")}
            maxLength={100}
          />
          <FormInput
            name="phone"
            label={t("fields.phone")}
            type="tel"
            maxLength={20}
          />
        </Form>
      </FormProvider>
    </Modal>
  );
}
