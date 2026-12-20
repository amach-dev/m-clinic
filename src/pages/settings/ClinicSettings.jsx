import { useEffect, useRef, useState } from "react";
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

function timeToSeconds(value) {
  const match = String(value ?? "")
    .trim()
    .match(/^([01]\d|2[0-3]):([0-5]\d)(?::([0-5]\d))?$/);

  if (!match) return null;

  return (
    Number(match[1]) * 3600 +
    Number(match[2]) * 60 +
    Number(match[3] ?? 0)
  );
}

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

  const [remoteUpdateAvailable, setRemoteUpdateAvailable] = useState(false);
  const previousSettingsRef = useRef(settings);
  const ownSaveRef = useRef(false);

  const {
    reset,
    setError,
    clearErrors,
    watch,
    formState: { isDirty },
  } = methods;

  const clinicName = watch("clinicName") ?? "";
  const workingStart = watch("workingStart") ?? "";
  const workingEnd = watch("workingEnd") ?? "";

  useEffect(() => {
    if (clinicName.trim()) {
      clearErrors("clinicName");
    }
  }, [clinicName, clearErrors]);

  useEffect(() => {
    const startMinutes = timeToSeconds(workingStart);
    const endMinutes = timeToSeconds(workingEnd);

    if (startMinutes !== null) {
      clearErrors("workingStart");
    }

    if (
      endMinutes !== null &&
      (startMinutes === null || startMinutes < endMinutes)
    ) {
      clearErrors("workingEnd");
    }
  }, [workingStart, workingEnd, clearErrors]);

  useEffect(() => {
    if (loading) return;

    const settingsChanged = previousSettingsRef.current !== settings;

    if (settingsChanged) {
      previousSettingsRef.current = settings;

      if (ownSaveRef.current) {
        ownSaveRef.current = false;
        reset(settings);
        setRemoteUpdateAvailable(false);
        return;
      }

      if (isDirty) {
        setRemoteUpdateAvailable(true);
        return;
      }

      reset(settings);
      setRemoteUpdateAvailable(false);
      return;
    }

    if (!isDirty && remoteUpdateAvailable) {
      reset(settings);
      setRemoteUpdateAvailable(false);
    }
  }, [settings, loading, reset, isDirty, remoteUpdateAvailable]);

  const handleSubmit = async (data) => {
    if (remoteUpdateAvailable) return;

    const normalizedData = {
      ...data,
      clinicName: data.clinicName?.trim() ?? "",
    };

    if (!normalizedData.clinicName) {
      setError("clinicName", {
        type: "manual",
        message: t("clinic.information.name.required"),
      });
      return;
    }

    const startMinutes = timeToSeconds(normalizedData.workingStart);
    const endMinutes = timeToSeconds(normalizedData.workingEnd);

    if (startMinutes === null || endMinutes === null) {
      const message = t("clinic.workingHours.validation.required");

      if (startMinutes === null) {
        setError("workingStart", { type: "manual", message });
      }

      if (endMinutes === null) {
        setError("workingEnd", { type: "manual", message });
      }

      return;
    }

    if (startMinutes >= endMinutes) {
      setError("workingEnd", {
        type: "manual",
        message: t("clinic.workingHours.validation.order"),
      });
      return;
    }

    ownSaveRef.current = true;

    try {
      await updateSettings(normalizedData);
      reset(normalizedData);
      setRemoteUpdateAvailable(false);
    } catch {
      ownSaveRef.current = false;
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

      {remoteUpdateAvailable && (
        <Alert
          variant="warning"
          title={t("clinic.messages.remoteUpdateTitle")}
        >
          <p>{t("clinic.messages.remoteUpdateDescription")}</p>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => {
              reset(settings);
              setRemoteUpdateAvailable(false);
            }}
          >
            {t("clinic.messages.reloadSettings")}
          </Button>
        </Alert>
      )}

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
                  remoteUpdateAvailable ||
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