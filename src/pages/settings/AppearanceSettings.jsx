import { useTranslation } from "react-i18next";

import Alert from "../../components/ui/Alert";
import Card from "../../components/ui/Card";
import styles from "./AppearanceSettings.module.css";

import { useTheme } from "../../context/ThemeContext";
import { useLanguageContext } from "../../context/LanguageContext";
import {
  LANGUAGE_OPTIONS,
} from "../../i18n/languages";

export default function AppearanceSettings() {
  const { t } = useTranslation("settings");

  const {
    theme,
    setTheme,
    themes,
  } = useTheme();

  const {
    language,
    changeLanguage,
    loading: languageLoading,
    error: languageError,
  } = useLanguageContext();

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h2 className={styles.title}>
          {t("appearance.title")}
        </h2>

        <p className={styles.description}>
          {t("appearance.description")}
        </p>
      </header>

      <Card>
        <Card.Header>
          <Card.Title>
            {t("appearance.theme.title")}
          </Card.Title>
        </Card.Header>

        <Card.Body className={styles.cardBody}>
          <div className={styles.section}>
            <div className={styles.sectionInfo}>
              <h3 className={styles.sectionTitle}>
                {t("appearance.theme.colorTheme.title")}
              </h3>

              <p className={styles.sectionDescription}>
                {t(
                  "appearance.theme.colorTheme.description",
                )}
              </p>
            </div>

            <div
              className={styles.options}
              role="radiogroup"
              aria-label={t(
                "appearance.theme.colorTheme.ariaLabel",
              )}
            >
              <button
                type="button"
                role="radio"
                aria-checked={
                  theme === themes.LIGHT
                }
                className={`${styles.option} ${
                  theme === themes.LIGHT
                    ? styles.optionActive
                    : ""
                }`}
                onClick={() =>
                  setTheme(themes.LIGHT)
                }
              >
                <span
                  className={styles.previewLight}
                  aria-hidden="true"
                >
                  <span />
                  <span />
                  <span />
                </span>

                <span
                  className={styles.optionContent}
                >
                  <span
                    className={styles.optionTitle}
                  >
                    {t(
                      "appearance.theme.light.title",
                    )}
                  </span>

                  <span
                    className={
                      styles.optionDescription
                    }
                  >
                    {t(
                      "appearance.theme.light.description",
                    )}
                  </span>
                </span>

                <span
                  className={styles.radio}
                  aria-hidden="true"
                />
              </button>

              <button
                type="button"
                role="radio"
                aria-checked={
                  theme === themes.DARK
                }
                className={`${styles.option} ${
                  theme === themes.DARK
                    ? styles.optionActive
                    : ""
                }`}
                onClick={() =>
                  setTheme(themes.DARK)
                }
              >
                <span
                  className={styles.previewDark}
                  aria-hidden="true"
                >
                  <span />
                  <span />
                  <span />
                </span>

                <span
                  className={styles.optionContent}
                >
                  <span
                    className={styles.optionTitle}
                  >
                    {t(
                      "appearance.theme.dark.title",
                    )}
                  </span>

                  <span
                    className={
                      styles.optionDescription
                    }
                  >
                    {t(
                      "appearance.theme.dark.description",
                    )}
                  </span>
                </span>

                <span
                  className={styles.radio}
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>
        </Card.Body>
      </Card>

      <Card>
        <Card.Header>
          <Card.Title>
            {t("appearance.language.title")}
          </Card.Title>
        </Card.Header>

        <Card.Body className={styles.cardBody}>
          <div className={styles.section}>
            <div className={styles.sectionInfo}>
              <h3 className={styles.sectionTitle}>
                {t(
                  "appearance.language.interfaceTitle",
                )}
              </h3>

              <p
                className={
                  styles.sectionDescription
                }
              >
                {t(
                  "appearance.language.description",
                )}
              </p>
            </div>

            <div
              className={styles.options}
              role="radiogroup"
              aria-label={t(
                "appearance.language.ariaLabel",
              )}
            >
              {LANGUAGE_OPTIONS.map((option) => {
                const isActive =
                  language === option.code;

                return (
                  <button
                    key={option.code}
                    type="button"
                    role="radio"
                    aria-checked={isActive}
                    disabled={languageLoading}
                    className={`${styles.option} ${
                      isActive
                        ? styles.optionActive
                        : ""
                    }`}
                    onClick={() =>
                      changeLanguage(option.code)
                    }
                  >
                    <span
                      className={
                        styles.optionContent
                      }
                    >
                      <span
                        className={
                          styles.optionTitle
                        }
                      >
                        {option.label}
                      </span>

                      <span
                        className={
                          styles.optionDescription
                        }
                      >
                        {option.code === "en"
                          ? t(
                              "appearance.language.english",
                            )
                          :option.code === "ar"
                          ? t(
                              "appearance.language.arabic",
                            )
                          : t(
                              "appearance.language.french",
                            )}
                      </span>
                    </span>

                    <span
                      className={styles.radio}
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </div>

            {languageError && (
              <Alert
                variant="danger"
                title={t("appearance.language.errorTitle")}
              >
                {languageError}
              </Alert>
            )}
          </div>
        </Card.Body>
      </Card>
    </div>
  );
}