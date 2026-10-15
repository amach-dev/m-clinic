import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import styles from "./Unauthorized.module.css";

export default function Unauthorized() {
  const { t } = useTranslation("layout");

  return (
    <main className={styles.page}>
      <div className={styles.shell}>
        <header className={styles.topbar}>
          <div className={styles.brand}>
            <span className={styles.brandMark} aria-hidden="true">
              M
            </span>
            <span className={styles.brandName}>M-Clinic</span>
          </div>

          <div className={styles.securityLabel}>
            <span className={styles.statusDot} aria-hidden="true" />
            {t("accessDenied.eyebrow")}
          </div>
        </header>

        <section className={styles.panel} aria-labelledby="access-denied-title">
          <div className={styles.visual} aria-hidden="true">
            <span className={styles.visualLabel}>
              {t("accessDenied.visualLabel")}
            </span>

            <div className={styles.shieldMark}>
              <svg viewBox="0 0 48 48" fill="none">
                <path
                  d="M24 5 39 11v11c0 10-6.4 17-15 21C15.4 39 9 32 9 22V11l15-6Z"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                />
                <path
                  d="M18 24h12M24 18v12"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
            </div>

            <div className={styles.visualBottom}>
              <span className={styles.errorCode}>403</span>
              <span className={styles.visualCaption}>
                {t("accessDenied.status")}
              </span>
            </div>
          </div>

          <div className={styles.content}>
            <span className={styles.eyebrow}>
              {t("accessDenied.codeLabel")}
            </span>
            <h1 className={styles.title} id="access-denied-title">
              {t("accessDenied.title")}
            </h1>
            <p className={styles.description}>
              {t("accessDenied.description")}
            </p>

            <div className={styles.statusRow}>
              <span>{t("accessDenied.statusLabel")}</span>
              <span className={styles.statusValue}>
                <span className={styles.statusDot} aria-hidden="true" />
                {t("accessDenied.status")}
              </span>
            </div>

            <Link to="/" className={styles.action}>
              <span>{t("accessDenied.action")}</span>
              <svg
                className={styles.actionIcon}
                viewBox="0 0 20 20"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M4 10h12m-5-5 5 5-5 5"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </Link>

            <p className={styles.note}>{t("accessDenied.note")}</p>
          </div>
        </section>

        <footer className={styles.footer}>
          <span>{t("accessDenied.footer")}</span>
          <span className={styles.footerCode}>M-CLINIC / 403</span>
        </footer>
      </div>
    </main>
  );
}
