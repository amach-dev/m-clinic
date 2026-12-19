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

  const metrics = [
    {
      key: "issued",
      label: t("financialSummary.totalBilled"),
      amount: data.invoicesCreatedAmount,
      count: data.invoicesCreatedCount,
    },
    {
      key: "collected",
      label: t("financialSummary.paid"),
      amount: data.collectedAmount,
      count: data.collectedCount,
    },
    {
      key: "outstanding",
      label: t("financialSummary.outstanding"),
      amount: data.outstandingAmount,
      count: data.outstandingCount,
    },
  ];

  return (
    <div className={styles.container}>
      {metrics.map((metric) => (
        <div
          className={styles.item}
          key={metric.key}
        >
          <div className={styles.itemHeader}>
            <span className={styles.label}>
              {metric.label}
            </span>

            <strong className={styles.amount}>
              {formatCurrency(metric.amount, language)}
            </strong>
          </div>

          <span className={styles.count}>
            {formatCount(metric.count, language)}{" "}
            {t("financialSummary.invoiceCount")}
          </span>
        </div>
      ))}
    </div>
  );
}