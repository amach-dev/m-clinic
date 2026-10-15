import { useEffect, useMemo, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useLanguageContext } from "../context/LanguageContext";
import { LANGUAGE_OPTIONS } from "../i18n/languages";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Navigate, useLocation, useNavigate } from "react-router-dom";

import Form, { FormInput } from "../components/ui/Form";
import Select from "../components/ui/Select";
import Button from "../components/ui/Button";
import Alert from "../components/ui/Alert";
import { useAuth } from "../context/AuthContext";

import styles from "./Login.module.css";

export default function Login() {
  const { language, changeLanguage } = useLanguageContext();
  const { t } = useTranslation("auth");

  const { login, isAuthenticated, loading: authLoading } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();

  const [serverError, setServerError] = useState("");
  const [setupSuccess, setSetupSuccess] = useState("");

  const loginSchema = useMemo(
    () =>
      z.object({
        username: z.string().trim().min(1, t("validation.username.required")),

        password: z.string().min(1, t("validation.password.required")),
      }),
    [t],
  );

  const methods = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: "",
      password: "",
    },
  });

  const {
    formState: { isSubmitting },
  } = methods;

  useEffect(() => {
    if (!location.state?.setupComplete) {
      return;
    }

    setSetupSuccess(t("setup.success"));

    navigate(location.pathname, {
      replace: true,
      state: {},
    });
  }, [location, navigate, t]);

  if (authLoading) {
    return null;
  }

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  async function handleSubmit(values) {
    setServerError("");

    const result = await login(values.username, values.password);

    if (!result.success) {
      setServerError(result.error);
      return;
    }

    const destination = location.state?.from?.pathname || "/";

    navigate(destination, {
      replace: true,
    });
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
        <div className={styles.mobileBrand}>
          <span className={styles.brandMark} aria-hidden="true">
            M
          </span>

          <span className={styles.brandName}>M-Clinic</span>
        </div>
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
        <div className={styles.header}>
          <span className={styles.formEyebrow}>{t("form.eyebrow")}</span>

          <h1 className={styles.title}>{t("form.title")}</h1>

          <p className={styles.subtitle}>{t("form.subtitle")}</p>
        </div>

        {setupSuccess && (
          <Alert variant="success" title={t("setup.title")} duration={5000}>
            {setupSuccess}
          </Alert>
        )}

        {serverError && (
          <Alert variant="danger" title={t("errors.signInTitle")}>
            {serverError}
          </Alert>
        )}

        <FormProvider {...methods}>
          <Form onSubmit={handleSubmit}>
            <FormInput
              name="username"
              label={t("fields.username.label")}
              placeholder={t("fields.username.placeholder")}
              autoComplete="username"
              autoFocus
              required
            />

            <FormInput
              name="password"
              type="password"
              label={t("fields.password.label")}
              placeholder={t("fields.password.placeholder")}
              autoComplete="current-password"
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
                {t("actions.signIn")}
              </Button>
            </div>
          </Form>
        </FormProvider>
      </section>
    </main>
  );
}
