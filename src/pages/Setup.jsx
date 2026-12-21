import { useCallback, useEffect, useMemo, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Navigate, useNavigate } from "react-router-dom";

import Form, { FormInput } from "../components/ui/Form";
import Select from "../components/ui/Select";
import Button from "../components/ui/Button";
import Alert from "../components/ui/Alert";

import { hasUsers, createFirstAdmin } from "../services/bootstrapService";
import { useLanguageContext } from "../context/LanguageContext";
import { LANGUAGE_OPTIONS } from "../i18n/languages";

import styles from "./Setup.module.css";

export default function Setup() {
  const { t } = useTranslation("setup");

  const { language, changeLanguage } = useLanguageContext();

  const navigate = useNavigate();

  const [checking, setChecking] = useState(true);
  const [initialized, setInitialized] = useState(false);
  const [serverError, setServerError] = useState("");

  const setupSchema = useMemo(
    () =>
      z
        .object({
          displayName: z
            .string()
            .trim()
            .min(1, t("validation.displayName.required")),

          username: z.string().trim().min(3, t("validation.username.min")),

          password: z.string().min(8, t("validation.password.min")),

          confirmPassword: z
            .string()
            .min(1, t("validation.confirmPassword.required")),
        })
        .refine((data) => data.password === data.confirmPassword, {
          path: ["confirmPassword"],
          message: t("validation.confirmPassword.match"),
        }),
    [t],
  );

  const methods = useForm({
    resolver: zodResolver(setupSchema),
    defaultValues: {
      displayName: "",
      username: "",
      password: "",
      confirmPassword: "",
    },
  });

  const {
    formState: { isSubmitting },
  } = methods;

  const checkInitialization = useCallback(async () => {
    let connectionUnavailable = false;

    try {
      const usersExist = await hasUsers();

      setInitialized(usersExist);
    } catch (error) {
      if (!error.response) {
        connectionUnavailable = true;
        return;
      }

      console.error("Failed to check application initialization:", error);

      setServerError(t("errors.initialization"));
    } finally {
      if (!connectionUnavailable) {
        setChecking(false);
      }
    }
  }, [t]);

  useEffect(() => {
    checkInitialization();
  }, [checkInitialization]);

  async function handleSubmit(values) {
    setServerError("");

    try {
      await createFirstAdmin({
        username: values.username,
        displayName: values.displayName,
        password: values.password,
      });

      navigate("/login", {
        replace: true,
        state: {
          setupComplete: true,
        },
      });
    } catch (error) {
      setServerError(error?.message || t("errors.createAccount"));
    }
  }

  if (checking) {
    return null;
  }

  if (initialized) {
    return <Navigate to="/login" replace />;
  }

  return (
    <main className={styles.page}>
      <section className={styles.intro} aria-label={t("brand.name")}>
        <div className={styles.brand}>
          <span className={styles.brandMark} aria-hidden="true">
            M
          </span>

          <span className={styles.brandName}>M-Clinic</span>
        </div>

        <div className={styles.introContent}>
          <span className={styles.eyebrow}>{t("intro.eyebrow")}</span>

          <h2 className={styles.introTitle}>{t("intro.title")}</h2>

          <p className={styles.introText}>{t("intro.description")}</p>
        </div>

        <div className={styles.introFooter}>
          <span className={styles.statusDot} aria-hidden="true" />

          <span>{t("intro.footer")}</span>
        </div>
      </section>

      <section className={styles.card}>
        <div className={styles.languageSwitcher}>
          <Select
            value={language}
            onChange={(event) => changeLanguage(event.target.value)}
            aria-label={t("language.select")}
            options={LANGUAGE_OPTIONS.map((option) => ({
              value: option.code,
              label: option.label,
            }))}
            fullWidth={false}
            className={styles.languageSelect}
          />
        </div>

        <div className={styles.mobileBrand}>
          <span className={styles.brandMark} aria-hidden="true">
            M
          </span>

          <span className={styles.brandName}>M-Clinic</span>
        </div>

        <div className={styles.header}>
          <span className={styles.eyebrow}>{t("form.eyebrow")}</span>

          <h1 className={styles.title}>{t("form.title")}</h1>

          <p className={styles.subtitle}>{t("form.subtitle")}</p>
        </div>

        {serverError && (
          <Alert variant="danger" title={t("errors.setupTitle")}>
            {serverError}
          </Alert>
        )}

        <FormProvider {...methods}>
          <Form onSubmit={handleSubmit}>
            <FormInput
              name="displayName"
              label={t("fields.displayName.label")}
              placeholder={t("fields.displayName.placeholder")}
              autoComplete="name"
              autoFocus
              required
            />

            <FormInput
              name="username"
              label={t("fields.username.label")}
              placeholder={t("fields.username.placeholder")}
              autoComplete="username"
              required
            />

            <FormInput
              name="password"
              type="password"
              label={t("fields.password.label")}
              placeholder={t("fields.password.placeholder")}
              autoComplete="new-password"
              required
            />

            <FormInput
              name="confirmPassword"
              type="password"
              label={t("fields.confirmPassword.label")}
              placeholder={t("fields.confirmPassword.placeholder")}
              autoComplete="new-password"
              required
            />

            <div className={styles.actions}>
              <Button
                type="submit"
                variant="primary"
                size="lg"
                fullWidth
                loading={isSubmitting}
              >
                {t("actions.createAccount")}
              </Button>
            </div>
          </Form>
        </FormProvider>
      </section>
    </main>
  );
}
