import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import Modal from "../../../components/ui/Modal";
import Button from "../../../components/ui/Button";
import Alert from "../../../components/ui/Alert";
import Form, {
  FormInput,
  FormSelect,
} from "../../../components/ui/Form";

import { createPatientSchema } from "../../../schemas/patientSchema";

const GENDERS = [
  {
    value: "Male",
    labelKey: "modal.form.gender.options.male",
  },
  {
    value: "Female",
    labelKey: "modal.form.gender.options.female",
  },
];

export default function EditPatientModal({
  open,
  onClose,
  onSubmit,
  isSubmitting,
  patient,
}) {
  const { t } = useTranslation("patients");

  const [apiError, setApiError] = useState(null);

  const patientSchema = useMemo(
    () => createPatientSchema(t),
    [t],
  );

  const methods = useForm({
    resolver: zodResolver(patientSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      gender: "",
      birthDate: "",
      phone: "",
    },
  });

  const genderOptions = GENDERS.map((gender) => ({
    value: gender.value,
    label: t(gender.labelKey),
  }));

  // Populate form when patient changes / modal opens
  useEffect(() => {
    if (!open || !patient) {
      return;
    }

    methods.reset({
      firstName: patient.firstName || "",
      lastName: patient.lastName || "",
      gender: patient.gender || "",
      birthDate: patient.birthDate || "",
      phone: patient.phone || "",
    });

    setApiError(null);
  }, [open, patient, methods]);

  async function handleFormSubmit(data) {
    setApiError(null);

    try {
      await onSubmit(data);

      methods.reset();
      onClose();
    } catch (err) {
      setApiError(
        err?.message ||
          t("modal.errors.edit"),
      );
    }
  }

  function handleClose() {
    if (isSubmitting) {
      return;
    }

    setApiError(null);
    methods.reset();
    onClose();
  }

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={t("editModal.title")}
      size="lg"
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
            onClick={methods.handleSubmit(
              handleFormSubmit,
            )}
            loading={isSubmitting}
          >
            {t("editModal.actions.save")}
          </Button>
        </>
      }
    >
      {apiError && (
        <div
          style={{
            marginBottom: "var(--space-4)",
          }}
        >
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
          <FormInput
            name="firstName"
            label={t("modal.form.firstName.label")}
            placeholder={t(
              "modal.form.firstName.placeholder",
            )}
            required
          />

          <FormInput
            name="lastName"
            label={t("modal.form.lastName.label")}
            placeholder={t(
              "modal.form.lastName.placeholder",
            )}
            required
          />

          <FormSelect
            name="gender"
            label={t("modal.form.gender.label")}
            options={genderOptions}
            placeholder={t(
              "modal.form.gender.placeholder",
            )}
            required
          />

          <FormInput
            name="birthDate"
            label={t(
              "modal.form.birthDate.label",
            )}
            type="date"
            required
          />

          <FormInput
            name="phone"
            label={t(
              "modal.form.phone.label",
            )}
            placeholder={t(
              "editModal.form.phone.placeholder",
            )}
            required
          />
        </Form>
      </FormProvider>
    </Modal>
  );
}