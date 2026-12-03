import { useEffect } from "react";
import { Controller, FormProvider, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";

import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import Alert from "../../components/ui/Alert";
import Skeleton from "../../components/ui/Skeleton";
import Can from "../../components/auth/Can";
import { useAuth } from "../../context/AuthContext";
import { PERMISSIONS } from "../../constants/permissions";
import ClinicLogoField from "../../features/settings/components/ClinicLogoField";
import Form, {
  FormInput,
  FormTextarea,
  FormRow,
} from "../../components/ui/Form";

import { useSettingsContext } from "../../context/SettingsContext";

import styles from "./ClinicSettings.module.css";

export default function ClinicSettings() {
  const { t } = useTranslation("settings");

  const { can } = useAuth();

  const {
    settings,
    loading,
    saving,
    error,
    success,
    updateSettings,
  } = useSettingsContext();

  const canManageSettings = can(PERMISSIONS.SETTINGS.MANAGE);

  const methods = useForm({
    defaultValues: settings,
  });

  const {
    reset,
    formState: { isDirty },
  } = methods;

  useEffect(() => {
    if (!loading) {
      reset(settings);
    }
  }, [settings, loading, reset]);

  const handleSubmit = async (data) => {
    try {
      await updateSettings(data);
      reset(data);
    } catch {
      // Error is already handled by useSettings.
    }
  };

  if (loading) {
    return (
      <div
        className={styles.state}
        role="status"
        aria-label={t("clinic.loading")}
      >
        <Skeleton variant="heading" width="38%" />
        <Skeleton variant="card" height={320} />
        <Skeleton variant="card" height={160} />
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h2 className={styles.title}>
          {t("clinic.title")}
        </h2>

        <p className={styles.description}>
          {t("clinic.description")}
        </p>
      </header>

      {error && (
        <Alert
          variant="danger"
          title={t("clinic.messages.saveErrorTitle")}
        >
          {error}
        </Alert>
      )}

      {success && (
        <Alert
          variant="success"
          title={t("clinic.messages.successTitle")}
        >
          {t("clinic.messages.successDescription")}
        </Alert>
      )}

      <FormProvider {...methods}>
        <Form
          className={styles.form}
          onSubmit={handleSubmit}
        >
          <Card>
            <Card.Header>
              <Card.Title>
                {t("clinic.information.title")}
              </Card.Title>
            </Card.Header>

            <Card.Body className={styles.cardSection}>
              <FormRow>
                <Controller
                  name="clinicLogo"
                  control={methods.control}
                  render={({ field }) => (
                    <ClinicLogoField
                      value={field.value}
                      onChange={field.onChange}
                      disabled={
                        saving ||
                        !canManageSettings
                      }
                    />
                  )}
                />
              </FormRow>

              <FormInput
                name="clinicName"
                label={t(
                  "clinic.information.name.label",
                )}
                placeholder={t(
                  "clinic.information.name.placeholder",
                )}
                required
                disabled={
                  saving ||
                  !canManageSettings
                }
                readOnly={!canManageSettings}
              />

              <FormInput
                name="clinicPhone"
                label={t(
                  "clinic.information.phone.label",
                )}
                type="tel"
                placeholder={t(
                  "clinic.information.phone.placeholder",
                )}
                disabled={
                  saving ||
                  !canManageSettings
                }
                readOnly={!canManageSettings}
              />

              <FormInput
                name="clinicPhone2"
                label={t(
                  "clinic.information.phone2.label",
                )}
                type="tel"
                placeholder={t(
                  "clinic.information.phone2.placeholder",
                )}
                disabled={
                  saving ||
                  !canManageSettings
                }
                readOnly={!canManageSettings}
              />

              <FormInput
                name="clinicSlogan"
                label={t(
                  "clinic.information.slogan.label",
                )}
                placeholder={t(
                  "clinic.information.slogan.placeholder",
                )}
                disabled={
                  saving ||
                  !canManageSettings
                }
                readOnly={!canManageSettings}
              />

              <FormRow>
                <FormInput
                  name="doctorName"
                  label={t(
                    "clinic.information.doctorName.label",
                  )}
                  placeholder={t(
                    "clinic.information.doctorName.placeholder",
                  )}
                  disabled={
                    saving ||
                    !canManageSettings
                  }
                  readOnly={!canManageSettings}
                />

                <FormInput
                  name="doctorSpecialty"
                  label={t(
                    "clinic.information.doctorSpecialty.label",
                  )}
                  placeholder={t(
                    "clinic.information.doctorSpecialty.placeholder",
                  )}
                  disabled={
                    saving ||
                    !canManageSettings
                  }
                  readOnly={!canManageSettings}
                />
              </FormRow>

              <FormRow>
                <FormTextarea
                  name="clinicAddress"
                  label={t(
                    "clinic.information.address.label",
                  )}
                  placeholder={t(
                    "clinic.information.address.placeholder",
                  )}
                  rows={3}
                  disabled={
                    saving ||
                    !canManageSettings
                  }
                  readOnly={!canManageSettings}
                />
              </FormRow>
            </Card.Body>
          </Card>

          <Card>
            <Card.Header>
              <Card.Title>
                {t("clinic.workingHours.title")}
              </Card.Title>
            </Card.Header>

            <Card.Body className={styles.cardSection}>
              <FormInput
                name="workingStart"
                label={t(
                  "clinic.workingHours.openingTime",
                )}
                type="time"
                disabled={
                  saving ||
                  !canManageSettings
                }
                readOnly={!canManageSettings}
              />

              <FormInput
                name="workingEnd"
                label={t(
                  "clinic.workingHours.closingTime",
                )}
                type="time"
                disabled={
                  saving ||
                  !canManageSettings
                }
                readOnly={!canManageSettings}
              />
            </Card.Body>
          </Card>

          <div className={styles.actions}>
            <Can permission={PERMISSIONS.SETTINGS.MANAGE}>
              <Button
                type="submit"
                variant="primary"
                disabled={
                  saving ||
                  !isDirty ||
                  !canManageSettings
                }
              >
                {saving
                  ? t("clinic.actions.saving")
                  : t("clinic.actions.save")}
              </Button>
            </Can>
          </div>
        </Form>
      </FormProvider>
    </div>
  );
}