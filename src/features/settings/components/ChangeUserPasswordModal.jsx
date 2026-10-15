import { useEffect } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";

import Modal from "../../../components/ui/Modal";
import Button from "../../../components/ui/Button";
import Alert from "../../../components/ui/Alert";

import Form, {
  FormInput,
  FormRow,
} from "../../../components/ui/Form";

import { useUsersContext } from "../../../context/UsersContext";

import styles from "./ChangeUserPasswordModal.module.css";

const DEFAULT_VALUES = {
  password: "",
  confirmPassword: "",
};

export default function ChangeUserPasswordModal({
  open,
  user,
  onClose,
}) {
  const { t } = useTranslation("settings");

  const {
    saving,
    error,
    changeUserPassword,
    clearError,
  } = useUsersContext();

  const methods = useForm({
    defaultValues: DEFAULT_VALUES,
  });

  const {
    reset,
  } = methods;

  useEffect(() => {
    if (!open) {
      return;
    }

    reset(DEFAULT_VALUES);
    clearError();
  }, [open, reset, clearError]);

  const handleFormSubmit = async (values) => {
    if (!user) return;

    if (values.password !== values.confirmPassword) {
      methods.setError("confirmPassword", {
        type: "validate",
        message: t(
          "users.changePasswordModal.validation.passwordsDoNotMatch"
        ),
      });

      return;
    }

    try {
      await changeUserPassword(
        user.id,
        values.password
      );

      reset(DEFAULT_VALUES);
      onClose();
    } catch {
      // Error is already handled by UsersContext.
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={t("users.changePasswordModal.title")}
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
                  "users.changePasswordModal.errorTitle"
                )}
              >
                {error}
              </Alert>
            </FormRow>
          )}

          {user && (
            <FormRow>
              <div className={styles.userInfo}>
                <span className={styles.userLabel}>
                  {t(
                    "users.changePasswordModal.userInfo.user"
                  )}
                </span>

                <span className={styles.userName}>
                  {user.display_name}
                </span>

                <span className={styles.username}>
                  @{user.username}
                </span>
              </div>
            </FormRow>
          )}

          <FormInput
            name="password"
            label={t(
              "users.changePasswordModal.fields.password.label"
            )}
            type="password"
            placeholder={t(
              "users.changePasswordModal.fields.password.placeholder"
            )}
            autoComplete="new-password"
            hint={t(
              "users.changePasswordModal.fields.password.hint"
            )}
            disabled={saving}
            required
          />

          <FormInput
            name="confirmPassword"
            label={t(
              "users.changePasswordModal.fields.confirmPassword.label"
            )}
            type="password"
            placeholder={t(
              "users.changePasswordModal.fields.confirmPassword.placeholder"
            )}
            autoComplete="new-password"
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
                  "users.changePasswordModal.actions.cancel"
                )}
              </Button>

              <Button
                type="submit"
                variant="primary"
                loading={saving}
              >
                {t(
                  "users.changePasswordModal.actions.change"
                )}
              </Button>
            </div>
          </FormRow>
        </Form>
      </FormProvider>
    </Modal>
  );
}