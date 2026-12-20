import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import Alert from "../components/ui/Alert";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import Skeleton from "../components/ui/Skeleton";

import RevenueChart from "../features/reports/components/RevenueChart";
import PatientAnalysis from "../features/reports/components/PatientAnalysis";
import FinancialSummary from "../features/reports/components/FinancialSummary";
import DoctorPerformance from "../features/reports/components/DoctorPerformance";

import { generateReportPdf } from "../features/reports/utils/generateReportPdf";
import { saveReportPdf } from "../features/reports/utils/saveReportPdf";

import { useSettingsContext } from "../context/SettingsContext";
import useReports from "../hooks/useReports";
import { formatDateOnly, getClinicDateOnly, parseDateOnly } from "../utils/dateUtils";

import styles from "./Reports.module.css";

const PERIODS = {
  TODAY: "today",
  WEEK: "week",
  MONTH: "month",
  CUSTOM: "custom",
};

function getPeriodRange(period) {
  const now = parseDateOnly(getClinicDateOnly()) || new Date();

  if (period === PERIODS.TODAY) {
    const start = new Date(now);
    start.setHours(0, 0, 0, 0);

    const end = new Date(start);
    end.setDate(end.getDate() + 1);

    return {
      startDate: formatDateOnly(start),
      endDate: formatDateOnly(end),
    };
  }

  if (period === PERIODS.WEEK) {
    const start = new Date(now);
    start.setHours(0, 0, 0, 0);

    const day = start.getDay();
    const diff = day === 0 ? 6 : day - 1;

    start.setDate(start.getDate() - diff);

    const end = new Date(start);
    end.setDate(end.getDate() + 7);

    return {
      startDate: formatDateOnly(start),
      endDate: formatDateOnly(end),
    };
  }

  if (period === PERIODS.MONTH) {
    const start = new Date(
      now.getFullYear(),
      now.getMonth(),
      1,
    );

    const end = new Date(
      now.getFullYear(),
      now.getMonth() + 1,
      1,
    );

    return {
      startDate: formatDateOnly(start),
      endDate: formatDateOnly(end),
    };
  }

  return null;
}

function addDays(dateString, days) {
  const date = new Date(`${dateString}T00:00:00`);

  date.setDate(date.getDate() + days);

  return formatDateOnly(date);
}

export default function Reports() {
  const { t } = useTranslation("reports");

  const [periodType, setPeriodType] = useState(PERIODS.MONTH);

  const [customStartDate, setCustomStartDate] = useState("");
  const [customEndDate, setCustomEndDate] = useState("");

  const [appliedCustomStartDate, setAppliedCustomStartDate] =
    useState("");

  const [appliedCustomEndDate, setAppliedCustomEndDate] =
    useState("");

  const { settings } = useSettingsContext();

  const resolvedClinicName = settings.clinicName || "clinic";

  const period = useMemo(() => {
    if (periodType !== PERIODS.CUSTOM) {
      return getPeriodRange(periodType);
    }

    if (
      !appliedCustomStartDate ||
      !appliedCustomEndDate
    ) {
      return null;
    }

    if (appliedCustomStartDate > appliedCustomEndDate) {
      return null;
    }

    return {
      startDate: appliedCustomStartDate,
      endDate: addDays(appliedCustomEndDate, 1),
    };
  }, [
    periodType,
    appliedCustomStartDate,
    appliedCustomEndDate,
  ]);

  const isInvalidCustomRange =
    periodType === PERIODS.CUSTOM &&
    customStartDate &&
    customEndDate &&
    customStartDate > customEndDate;

  const canApplyCustomRange =
    customStartDate &&
    customEndDate &&
    !isInvalidCustomRange;

  const { report, loading, error, reload } = useReports(period);

  const financial = report?.financial ?? {};

  function handleApplyCustomRange() {
    if (!canApplyCustomRange) {
      return;
    }

    setAppliedCustomStartDate(customStartDate);
    setAppliedCustomEndDate(customEndDate);
  }

  async function handleExport() {
    if (!report) {
      return;
    }

    try {
      const doc = generateReportPdf(
        report,
        resolvedClinicName,
      );

      const startDate =
        report.period?.startDate || "report";

      const endDate = report.period?.endDate
        ? addDays(report.period.endDate, -1)
        : "";

      const fileName = `clinic-report-${startDate}-${endDate}.pdf`;

      await saveReportPdf(doc, fileName);
    } catch (error) {
      console.error(
        "Failed to export report:",
        error,
      );
    }
  }

  return (
    <main className={styles.page}>
      {/* ── Header ─────────────────────────── */}

      <header className={styles.header}>
        <div>
          <h1 className="page-header__title">
            {t("title")}
          </h1>

          <p className="page-header__subtitle">
            {t("subtitle")}
          </p>
        </div>

        <div className={styles.headerActions}>
          <Button
            variant="secondary"
            onClick={reload}
            disabled={loading || !period}
          >
            {t("actions.refresh")}
          </Button>

          <Button
            variant="primary"
            onClick={handleExport}
            disabled={!report || loading}
          >
            {t("actions.exportPdf")}
          </Button>
        </div>
      </header>

      {/* ── Period Filter ──────────────────── */}

      <section className={styles.filters}>
        {isInvalidCustomRange && (
          <p
            className={styles.dateError}
            role="alert"
          >
            {t("filters.invalidRange")}
          </p>
        )}

        <div className={styles.filterControls}>
          <div className={styles.periodButtons}>
            <Button
              variant={
                periodType === PERIODS.TODAY
                  ? "primary"
                  : "secondary"
              }
              onClick={() =>
                setPeriodType(PERIODS.TODAY)
              }
            >
              {t("periods.today")}
            </Button>

            <Button
              variant={
                periodType === PERIODS.WEEK
                  ? "primary"
                  : "secondary"
              }
              onClick={() =>
                setPeriodType(PERIODS.WEEK)
              }
            >
              {t("periods.thisWeek")}
            </Button>

            <Button
              variant={
                periodType === PERIODS.MONTH
                  ? "primary"
                  : "secondary"
              }
              onClick={() =>
                setPeriodType(PERIODS.MONTH)
              }
            >
              {t("periods.thisMonth")}
            </Button>

            <Button
              variant={
                periodType === PERIODS.CUSTOM
                  ? "primary"
                  : "secondary"
              }
              onClick={() =>
                setPeriodType(PERIODS.CUSTOM)
              }
            >
              {t("periods.custom")}
            </Button>
          </div>

          {periodType === PERIODS.CUSTOM && (
            <div className={styles.customRange}>
              <label>
                {t("filters.from")}

                <input
                  type="date"
                  value={customStartDate}
                  onChange={(event) =>
                    setCustomStartDate(
                      event.target.value,
                    )
                  }
                />
              </label>

              <label>
                {t("filters.to")}

                <input
                  type="date"
                  value={customEndDate}
                  onChange={(event) =>
                    setCustomEndDate(
                      event.target.value,
                    )
                  }
                />
              </label>

              <Button
                variant="primary"
                onClick={handleApplyCustomRange}
                disabled={!canApplyCustomRange}
              >
                {t("filters.applyRange")}
              </Button>
            </div>
          )}
        </div>
      </section>

      {/* ── Error ──────────────────────────── */}

      {error && (
        <Alert variant="danger" title={t("errors.title")}>
          {error}
        </Alert>
      )}

      {/* ── Loading ───────────────────────── */}

      {loading && (
        <div
          className={styles.loading}
          role="status"
          aria-label={t("loading")}
        >
          <section className={styles.mainGrid}>
            <Skeleton variant="card" height={300} />
            <Skeleton variant="card" height={300} />
          </section>
          <section className={styles.bottomGrid}>
            <Skeleton variant="card" height={220} />
            <Skeleton variant="card" height={220} />
          </section>
        </div>
      )}

      {/* ── Report ────────────────────────── */}

      {!loading && report && (
        <>
          {/* ── Main Reports ──────────────── */}

          <section className={styles.mainGrid}>
            <Card>
              <Card.Header>
                <Card.Title>
                  {t("sections.revenueOverview")}
                </Card.Title>
              </Card.Header>

              <Card.Body>
                <RevenueChart
                  data={report.revenueByDay}
                />
              </Card.Body>
            </Card>

            <Card>
              <Card.Header>
                <Card.Title>
                  {t("sections.patientAnalysis")}
                </Card.Title>
              </Card.Header>

              <Card.Body>
                <PatientAnalysis
                  data={report.patientAnalysis}
                />
              </Card.Body>
            </Card>
          </section>

          {/* ── Bottom Reports ────────────── */}

          <section className={styles.bottomGrid}>
            <Card>
              <Card.Header>
                <Card.Title>
                  {t("sections.financialSummary")}
                </Card.Title>
              </Card.Header>

              <Card.Body>
                <FinancialSummary
                  data={financial}
                />
              </Card.Body>
            </Card>

            <Card>
              <Card.Header>
                <Card.Title>
                  {t("sections.doctorPerformance")}
                </Card.Title>
              </Card.Header>

              <Card.Body>
                <DoctorPerformance
                  data={report.doctorPerformance}
                />
              </Card.Body>
            </Card>
          </section>
        </>
      )}
    </main>
  );
}