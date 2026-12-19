import { useTranslation } from "react-i18next";

import styles from "./PatientAnalysis.module.css";

const AGE_GROUP_KEYS = [
  "0_17",
  "18_29",
  "30_44",
  "45_59",
  "60_plus",
];

function formatNumber(value, language) {
  const locale = language?.startsWith("fr") ? "fr-DZ" : "en-DZ";
  return Number(value ?? 0).toLocaleString(locale);
}

function formatPercentage(value, total) {
  return total > 0 ? Math.round((value / total) * 100) : 0;
}

export default function PatientAnalysis({ data = {} }) {
  const { t, i18n } = useTranslation("reports");
  const language = i18n.resolvedLanguage || "en";
  const total = Number(data.total) || 0;
  const male = Number(data.maleCount) || 0;
  const female = Number(data.femaleCount) || 0;
  const maleShare = total > 0 ? (male / total) * 100 : 0;
  const femaleShare = total > 0 ? (female / total) * 100 : 0;
  const malePercentage = formatPercentage(male, total);
  const femalePercentage = formatPercentage(female, total);
  const ageCounts = new Map(
    (data.ageGroups ?? []).map((item) => [
      item.ageGroup,
      Number(item.count) || 0,
    ]),
  );

  if (!total) {
    return (
      <div className={styles.empty}>
        {t("patientAnalysis.noData")}
      </div>
    );
  }

  return (
    <div className={styles.container}>


      <section
        className={styles.section}
        aria-label={t("patientAnalysis.genderDistribution")}
      >
        <div className={styles.sectionHeader}>
          <h3>{t("patientAnalysis.genderDistribution")}</h3>
          <span>{formatNumber(total, language)}</span>
        </div>

        <div
          className={styles.genderTrack}
          role="img"
          aria-label={`${t("patientAnalysis.male")}: ${malePercentage}%, ${t("patientAnalysis.female")}: ${femalePercentage}%`}
        >
          <span className={styles.maleSegment} style={{ width: `${maleShare}%` }} />
          <span className={styles.femaleSegment} style={{ width: `${femaleShare}%` }} />
        </div>

        <div className={styles.legend}>
          <div className={styles.legendItem}>
            <span className={`${styles.dot} ${styles.maleDot}`} />
            <span>{t("patientAnalysis.male")}</span>
            <strong>{formatNumber(male, language)}</strong>
            <small>{malePercentage}%</small>
          </div>
          <div className={styles.legendItem}>
            <span className={`${styles.dot} ${styles.femaleDot}`} />
            <span>{t("patientAnalysis.female")}</span>
            <strong>{formatNumber(female, language)}</strong>
            <small>{femalePercentage}%</small>
          </div>
        </div>
      </section>

      <section
        className={styles.section}
        aria-label={t("patientAnalysis.ageDistribution")}
      >
        <div className={styles.sectionHeader}>
          <h3>{t("patientAnalysis.ageDistribution")}</h3>
          <span>{t("patientAnalysis.ageAtPeriodEnd")}</span>
        </div>

        <div className={styles.ageList}>
          {AGE_GROUP_KEYS.map((key) => {
            const count = ageCounts.get(key) ?? 0;
            const percentage = formatPercentage(count, total);

            return (
              <div className={styles.ageRow} key={key}>
                <div className={styles.ageLabel}>
                  <span>{t(`patientAnalysis.ageGroups.${key}`)}</span>
                  <strong>{formatNumber(count, language)}</strong>
                </div>
                <div className={styles.ageTrack}>
                  <span style={{ width: `${percentage}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
