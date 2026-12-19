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

export default function FinancialSummary({ data = {} }) {
  const { t, i18n } = useTranslation("reports");
  const language = i18n.resolvedLanguage || "en";

  const issued = Number(data.invoicesCreatedAmount) || 0;
  const collected = Number(data.collectedAmount) || 0;
  const outstanding = Number(data.outstandingAmount) || 0;
  const scaleMaximum = Math.max(issued, collected, 1);

  const activity = [
    {
      key: "issued",
      label: t("financialSummary.totalBilled"),
      amount: issued,
      count: data.invoicesCreatedCount,
      basis: t("financialSummary.issuedBasis"),
      width: (issued / scaleMaximum) * 100,
      tone: "issued",
    },
    {
      key: "collected",
      label: t("financialSummary.paid"),
      amount: collected,
      count: data.collectedCount,
      basis: t("financialSummary.collectedBasis"),
      width: (collected / scaleMaximum) * 100,
      tone: "collected",
    },
  ];

  return (
    <div className={styles.container}>
      <div className={styles.activityList}>
        {activity.map((item) => (
          <div className={styles.activity} key={item.key}>
            <div className={styles.activityHeader}>
              <div className={styles.activityLabel}>
                <strong>{item.label}</strong>
                <span>{item.basis}</span>
              </div>
              <div className={styles.activityValue}>
                <strong>{formatCurrency(item.amount, language)}</strong>
                <span>
                  {formatCount(item.count, language)}{" "}
                  {t("financialSummary.invoiceCount")}
                </span>
              </div>
            </div>
            <div
              className={styles.track}
              role="img"
              aria-label={`${item.label}: ${formatCurrency(item.amount, language)}`}
            >
              <span
                className={`${styles.bar} ${styles[item.tone]}`}
                style={{ width: `${item.width}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      <div className={styles.outstanding}>
        <div>
          <span className={styles.outstandingLabel}>
            {t("financialSummary.outstanding")}
          </span>
          <span className={styles.outstandingBasis}>
            {t("financialSummary.outstandingBasis")}
          </span>
        </div>
        <strong>{formatCurrency(outstanding, language)}</strong>
        <span className={styles.outstandingCount}>
          {formatCount(data.outstandingCount, language)}{" "}
          {t("financialSummary.invoiceCount")}
        </span>
      </div>

    </div>
  );
}
