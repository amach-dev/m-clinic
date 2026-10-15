import { useEffect } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";

import Modal from "../../../components/ui/Modal";
import Button from "../../../components/ui/Button";
import Alert from "../../../components/ui/Alert";

import Form, {
  FormInput,
  FormSelect,
  FormRow,
} from "../../../components/ui/Form";

import { useUsersContext } from "../../../context/UsersContext";

import styles from "./CreateUserModal.module.css";

const DEFAULT_VALUES = {
  username: "",
  displayName: "",
  password: "",
  roleId: "",
};

export default function CreateUserModal({
  open,
  onClose,
  onCreated,
}) {
  const { t } = useTranslation("settings");

  const {
    roles,
    saving,
    error,
    createUser,
    clearError,
  } = useUsersContext();

  const methods = useForm({
    defaultValues: DEFAULT_VALUES,
  });

  const { reset } = methods;

  useEffect(() => {
    if (!open) {
      return;
    }

    reset(DEFAULT_VALUES);
    clearError();
  }, [open, reset, clearError]);

  const roleOptions = roles.map((role) => ({
    value: String(role.id),
    label: t(`roles.names.${role.key}`, {
      defaultValue: role.key,
    }),
  }));

  const handleFormSubmit = async (values) => {
    try {
      await createUser({
        username: values.username,
        displayName: values.displayName,
        password: values.password,
        roleId: Number(values.roleId),
      });

      reset(DEFAULT_VALUES);
      onCreated?.();
      onClose();
    } catch {
      // Error is already handled by UsersContext.
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={t("users.createModal.title")}
      size="md"
      closeOnOverlay={!saving}
      closeOnEscape={!saving}
    >
      <FormProvider {...methods}>
        <Form
          className={styles.form}
          onSubmit={handleFormSubmit}
        >
          {error && (
            <FormRow>
              <Alert
                variant="danger"
                title={t(
                  "users.createModal.errorTitle",
                )}
              >
                {error}
              </Alert>
            </FormRow>
          )}

          <FormInput
            name="displayName"
            label={t(
              "users.createModal.fields.displayName.label",
            )}
            placeholder={t(
              "users.createModal.fields.displayName.placeholder",
            )}
            autoComplete="name"
            disabled={saving}
            required
          />

          <FormInput
            name="username"
            label={t(
              "users.createModal.fields.username.label",
            )}
            placeholder={t(
              "users.createModal.fields.username.placeholder",
            )}
            autoComplete="username"
            disabled={saving}
            required
          />

          <FormSelect
            name="roleId"
            label={t(
              "users.createModal.fields.role.label",
            )}
            options={roleOptions}
            disabled={saving}
            required
          />

          <FormInput
            name="password"
            label={t(
              "users.createModal.fields.password.label",
            )}
            type="password"
            placeholder={t(
              "users.createModal.fields.password.placeholder",
            )}
            autoComplete="new-password"
            hint={t(
              "users.createModal.fields.password.hint",
            )}
            disabled={saving}
            required
          />

          <FormRow>
            <div className={styles.footer}>
              <Button
                type="button"
                variant="ghost"
                onClick={onClose}
                disabled={saving}
              >
                {t("users.createModal.actions.cancel")}
              </Button>

              <Button
                type="submit"
                variant="primary"
                loading={saving}
              >
                {t(
                  "users.createModal.actions.create",
                )}
              </Button>
            </div>
          </FormRow>
        </Form>
      </FormProvider>
    </Modal>
  );
}