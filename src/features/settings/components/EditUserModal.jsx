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

import styles from "./EditUserModal.module.css";

const DEFAULT_VALUES = {
  username: "",
  displayName: "",
  roleId: "",
};

export default function EditUserModal({
  open,
  user,
  onClose,
  onUpdated,
}) {
  const { t } = useTranslation("settings");

  const {
    roles,
    saving,
    error,
    updateUser,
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

    clearError();

    if (!user) {
      reset(DEFAULT_VALUES);
      return;
    }

    reset({
      username: user.username ?? "",
      displayName: user.display_name ?? "",
      roleId: user.role_id
        ? String(user.role_id)
        : "",
    });
  }, [open, user, reset, clearError]);

  const roleOptions = roles.map((role) => ({
    value: String(role.id),
    label: t(`roles.names.${role.key}`, {
      defaultValue: role.key,
    }),
  }));

  const handleFormSubmit = async (values) => {
    if (!user) return;

    try {
      await updateUser({
        id: user.id,
        username: values.username,
        displayName: values.displayName,
        roleId: Number(values.roleId),
      });

      reset(values);
      onUpdated?.();
      onClose();
    } catch {
      // Error is already handled by UsersContext.
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={t("users.editModal.title")}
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
                  "users.editModal.errorTitle",
                )}
              >
                {error}
              </Alert>
            </FormRow>
          )}

          <FormInput
            name="displayName"
            label={t(
              "users.editModal.fields.displayName.label",
            )}
            placeholder={t(
              "users.editModal.fields.displayName.placeholder",
            )}
            autoComplete="name"
            disabled={saving}
            required
          />

          <FormInput
            name="username"
            label={t(
              "users.editModal.fields.username.label",
            )}
            placeholder={t(
              "users.editModal.fields.username.placeholder",
            )}
            autoComplete="username"
            disabled={saving}
            required
          />

          <FormSelect
            name="roleId"
            label={t(
              "users.editModal.fields.role.label",
            )}
            options={roleOptions}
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
                {t(
                  "users.editModal.actions.cancel",
                )}
              </Button>

              <Button
                type="submit"
                variant="primary"
                loading={saving}
              >
                {t(
                  "users.editModal.actions.save",
                )}
              </Button>
            </div>
          </FormRow>
        </Form>
      </FormProvider>
    </Modal>
  );
}