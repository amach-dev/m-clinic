import { useTranslation } from "react-i18next";

import styles from "./FinancialSummary.module.css";

function formatCurrency(value, language) {
  const locale = language?.startsWith("fr")
    ? "fr-DZ"
    : "en-DZ";

  return `${Number(value ?? 0).toLocaleString(locale)} D.A`;
}

function formatCount(value, language) {
  const locale = language?.startsWith("fr")
    ? "fr-DZ"
    : "en-DZ";

  return Number(value ?? 0).toLocaleString(locale);
}

function InvoiceIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7 3.5h7l4 4V20a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4.5a1 1 0 0 1 1-1Z" />
      <path d="M14 3.5v4h4M9 12h6M9 16h6" />
    </svg>
  );
}

function WalletIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 6.5h14a2 2 0 0 1 2 2V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6.5Z" />
      <path d="M3.5 7V5a2 2 0 0 1 2-2H17M15 13h5" />
      <path d="M16 13h.01" />
    </svg>
  );
}

function ClockIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}

export default function FinancialSummary({ data = {} }) {
  const { t, i18n } = useTranslation("reports");
  const language = i18n.resolvedLanguage || "en";

  const metrics = [
    {
      key: "issued",
      label: t("financialSummary.totalBilled"),
      description: t("financialSummary.issuedBasis"),
      amount: data.invoicesCreatedAmount,
      count: data.invoicesCreatedCount,
      icon: <InvoiceIcon />,
    },
    {
      key: "collected",
      label: t("financialSummary.paid"),
      description: t("financialSummary.collectedBasis"),
      amount: data.collectedAmount,
      count: data.collectedCount,
      icon: <WalletIcon />,
    },
    {
      key: "outstanding",
      label: t("financialSummary.outstanding"),
      description: t("financialSummary.outstandingBasis"),
      amount: data.outstandingAmount,
      count: data.outstandingCount,
      icon: <ClockIcon />,
    },
  ];

  return (
    <div className={styles.container}>
      {metrics.map((metric) => (
        <div className={styles.metric} key={metric.key}>
          <div className={`${styles.iconWrap} ${styles[metric.key]}`}>
            {metric.icon}
          </div>

          <div className={styles.content}>
            <div className={styles.description}>
              <strong className={styles.label}>{metric.label}</strong>
              <span className={styles.basis}>{metric.description}</span>
            </div>

            <div className={styles.valueGroup}>
              <strong className={styles.amount}>
                {formatCurrency(metric.amount, language)}
              </strong>
              <span className={styles.count}>
                {formatCount(metric.count, language)}{" "}
                {t("financialSummary.invoiceCount")}
              </span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
