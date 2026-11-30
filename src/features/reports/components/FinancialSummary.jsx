import { useMemo } from "react";
import { useTranslation } from "react-i18next";

import styles from "./FinancialSummary.module.css";

function formatCurrency(value, language) {
  const locale = language?.startsWith("fr")
    ? "fr-DZ"
    : "en-DZ";

  return `${Number(value ?? 0).toLocaleString(locale)} D.A`;
}

export default function FinancialSummary({ data = {} }) {
  const { t, i18n } = useTranslation("reports");

  const language = i18n.resolvedLanguage || "en";

  const summary = useMemo(() => {
    const totalBilled = Number(data.totalBilled) || 0;
    const paid = Number(data.paid) || 0;
    const outstanding = Number(data.outstanding) || 0;

    const paidPercentage =
      totalBilled > 0
        ? Math.round((paid / totalBilled) * 100)
        : 0;

    const outstandingPercentage =
      totalBilled > 0
        ? Math.round(
            (outstanding / totalBilled) * 100,
          )
        : 0;

    return {
      totalBilled,
      paid,
      outstanding,
      paidPercentage,
      outstandingPercentage,
    };
  }, [data]);

  return (
    <div className={styles.container}>
      <div className={styles.total}>
        <span className={styles.totalLabel}>
          {t("financialSummary.totalBilled")}
        </span>

        <strong className={styles.totalValue}>
          {formatCurrency(
            summary.totalBilled,
            language,
          )}
        </strong>
      </div>

      <div className={styles.progress}>
        <span
          className={styles.progressPaid}
          style={{
            width: `${Math.min(
              summary.paidPercentage,
              100,
            )}%`,
          }}
        />
        <span
          className={styles.progressOutstanding}
          style={{
            width: `${Math.min(
              summary.outstandingPercentage,
              100,
            )}%`,
          }}
        />
      </div>

      <div className={styles.breakdown}>
        <div className={styles.item}>
          <div className={styles.itemLabel}>
            <span
              className={`${styles.dot} ${styles.paid}`}
              aria-hidden="true"
            />

            <span>
              {t("financialSummary.paid")}
            </span>
          </div>

          <div className={styles.itemValue}>
            <strong>
              {formatCurrency(
                summary.paid,
                language,
              )}
            </strong>

            <span>
              {summary.paidPercentage}%
            </span>
          </div>
        </div>

        <div className={styles.item}>
          <div className={styles.itemLabel}>
            <span
              className={`${styles.dot} ${styles.outstanding}`}
              aria-hidden="true"
            />

            <span>
              {t("financialSummary.outstanding")}
            </span>
          </div>

          <div className={styles.itemValue}>
            <strong>
              {formatCurrency(
                summary.outstanding,
                language,
              )}
            </strong>

            <span>
              {summary.outstandingPercentage}%
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}