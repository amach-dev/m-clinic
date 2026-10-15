import jsPDF from "jspdf";
import i18n from "../../../i18n/i18n";

import {
  AppointmentStatus,
  APPOINTMENT_STATUS_KEYS,
} from "../../../constants/appointment-status";

/* ─────────────────────────────────────────────
   Translation
   ───────────────────────────────────────────── */

function getTranslation() {
  return i18n.getFixedT(
    i18n.resolvedLanguage,
    "reports",
  );
}

function getAppointmentsTranslation() {
  return i18n.getFixedT(
    i18n.resolvedLanguage,
    "appointments",
  );
}

/* ─────────────────────────────────────────────
   Helpers
   ───────────────────────────────────────────── */

function getCurrentLocale() {
  return i18n.resolvedLanguage?.startsWith("fr")
    ? "fr-DZ"
    : "en-DZ";
}

function escapePdfText(value = "") {
  return String(value);
}

function formatCurrency(value) {
  const locale = getCurrentLocale();

  return `${Number(value ?? 0).toLocaleString(locale)} D.A`;
}

function formatDate(date) {
  if (!date) {
    return "";
  }

  const parsed = new Date(`${date}T00:00:00`);

  if (Number.isNaN(parsed.getTime())) {
    return date;
  }

  return new Intl.DateTimeFormat(
    getCurrentLocale(),
  ).format(parsed);
}

function formatChange(change, t) {
  if (!change) {
    return "";
  }

  if (change.state === "new") {
    return t("changes.new");
  }

  const percentage = Number(change.percentage) || 0;

  if (percentage === 0) {
    return "0%";
  }

  return `${percentage > 0 ? "+" : ""}${percentage}%`;
}

function normalizeAppointmentStatus(status) {
  return (
    Object.values(AppointmentStatus).find(
      (value) =>
        value.toLowerCase() ===
        String(status ?? "")
          .trim()
          .toLowerCase(),
    ) || null
  );
}

function formatStatusLabel(status) {
  const tAppointments =
    getAppointmentsTranslation();

  const normalizedStatus =
    normalizeAppointmentStatus(status);

  if (normalizedStatus) {
    const key =
      APPOINTMENT_STATUS_KEYS[
        normalizedStatus
      ];

    if (key) {
      return tAppointments(key);
    }
  }

  const fallback =
    status
      ?.toLowerCase()
      .replace(/_/g, " ")
      .replace(/\b\w/g, (char) =>
        char.toUpperCase(),
      ) || null;

  if (fallback) {
    return fallback;
  }

  return getTranslation()("pdf.unknown");
}

function addSectionTitle(doc, title, x, y) {
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(31, 41, 55);
  doc.text(escapePdfText(title), x, y);

  return y + 8;
}

function addKpi(
  doc,
  { label, value, change },
  x,
  y,
  width,
) {
  const height = 30;

  doc.setFillColor(248, 249, 251);
  doc.setDrawColor(229, 231, 236);

  doc.roundedRect(
    x,
    y,
    width,
    height,
    3,
    3,
    "FD",
  );

  doc.setFontSize(8);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(107, 114, 128);

  doc.text(
    escapePdfText(label),
    x + 5,
    y + 8,
  );

  doc.setFontSize(13);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(17, 24, 39);

  doc.text(
    escapePdfText(value),
    x + 5,
    y + 18,
  );

  if (change) {
    doc.setFontSize(7);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(107, 114, 128);

    doc.text(
      escapePdfText(change),
      x + 5,
      y + 25,
    );
  }

  return y + height;
}

function addSummaryRow(
  doc,
  label,
  value,
  x,
  y,
  width,
) {
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(75, 85, 99);

  doc.text(
    escapePdfText(label),
    x,
    y,
  );

  doc.setFont("helvetica", "bold");
  doc.setTextColor(17, 24, 39);

  doc.text(
    escapePdfText(value),
    x + width,
    y,
    {
      align: "right",
    },
  );

  return y + 8;
}

/* ─────────────────────────────────────────────
   Revenue Chart
   ───────────────────────────────────────────── */

function addRevenueChart(
  doc,
  data,
  x,
  y,
  width,
) {
  const t = getTranslation();

  const chartHeight = 58;
  const labelHeight = 10;

  const chartX = x + 8;
  const chartY = y + 8;
  const chartWidth = width - 16;
  const graphHeight =
    chartHeight - labelHeight;

  doc.setFillColor(248, 249, 251);
  doc.setDrawColor(229, 231, 236);

  doc.roundedRect(
    x,
    y,
    width,
    chartHeight,
    3,
    3,
    "FD",
  );

  if (!data?.length) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(156, 163, 175);

    doc.text(
      escapePdfText(
        t("charts.revenue.noData"),
      ),
      x + width / 2,
      y + chartHeight / 2,
      {
        align: "center",
      },
    );

    return y + chartHeight;
  }

  const points = data.map((item) => ({
    date: item.date,
    value:
      Number(
        item.revenue ??
          item.total ??
          item.amount ??
          0,
      ) || 0,
  }));

  const maxValue = Math.max(
    ...points.map((item) => item.value),
    0,
  );

  const safeMax =
    maxValue > 0 ? maxValue : 1;

  /* Grid lines */

  const gridCount = 3;

  doc.setLineWidth(0.2);
  doc.setDrawColor(229, 231, 236);

  for (
    let index = 0;
    index <= gridCount;
    index += 1
  ) {
    const gridY =
      chartY +
      graphHeight -
      (graphHeight / gridCount) * index;

    doc.line(
      chartX,
      gridY,
      chartX + chartWidth,
      gridY,
    );
  }

  /* Chart line */

  const step =
    points.length > 1
      ? chartWidth / (points.length - 1)
      : chartWidth / 2;

  const chartPoints = points.map(
    (point, index) => {
      const pointX =
        points.length > 1
          ? chartX + step * index
          : chartX + chartWidth / 2;

      const pointY =
        chartY +
        graphHeight -
        (point.value / safeMax) *
          graphHeight;

      return {
        x: pointX,
        y: pointY,
        value: point.value,
        date: point.date,
      };
    },
  );

  /* Area */

  if (chartPoints.length > 1) {
    doc.setFillColor(225, 240, 250);

    const areaPoints = [
      [
        chartPoints[0].x,
        chartY + graphHeight,
      ],
      ...chartPoints.map((point) => [
        point.x,
        point.y,
      ]),
      [
        chartPoints[chartPoints.length - 1]
          .x,
        chartY + graphHeight,
      ],
    ];

    const path = areaPoints.reduce(
      (result, point, index) => {
        if (index === 0) {
          return `${result}M ${point[0]} ${point[1]}`;
        }

        return `${result} L ${point[0]} ${point[1]}`;
      },
      "",
    );

    doc.path(`${path} Z`, "F");
  }

  /* Line */

  doc.setDrawColor(12, 127, 212);
  doc.setLineWidth(0.8);

  for (
    let index = 1;
    index < chartPoints.length;
    index += 1
  ) {
    const previous =
      chartPoints[index - 1];

    const current =
      chartPoints[index];

    doc.line(
      previous.x,
      previous.y,
      current.x,
      current.y,
    );
  }

  /* Points */

  doc.setFillColor(12, 127, 212);

  chartPoints.forEach((point) => {
    doc.circle(
      point.x,
      point.y,
      1.1,
      "F",
    );
  });

  /* X axis labels */

  doc.setFont(
    "helvetica",
    "normal",
  );

  doc.setFontSize(6);
  doc.setTextColor(107, 114, 128);

  const labelIndexes =
    points.length <= 7
      ? points.map((_, index) => index)
      : [
          0,
          Math.floor(
            (points.length - 1) / 2,
          ),
          points.length - 1,
        ];

  [...new Set(labelIndexes)].forEach(
    (index) => {
      const point =
        chartPoints[index];

      if (!point) {
        return;
      }

      doc.text(
        escapePdfText(
          formatDate(point.date),
        ),
        point.x,
        chartY +
          graphHeight +
          7,
        {
          align: "center",
        },
      );
    },
  );

  /* Y axis max */

  doc.setFontSize(6);
  doc.setTextColor(107, 114, 128);

  doc.text(
    escapePdfText(
      formatCurrency(maxValue),
    ),
    chartX,
    chartY - 2,
  );

  return y + chartHeight;
}

/* ─────────────────────────────────────────────
   Appointment Breakdown
   ───────────────────────────────────────────── */

function addAppointmentBreakdown(
  doc,
  statuses,
  x,
  y,
  width,
) {
  const t = getTranslation();

  const rowHeight = 10;
  const headerHeight = 8;
  const rows = statuses ?? [];

  const height =
    Math.max(rows.length, 1) *
      rowHeight +
    headerHeight +
    8;

  doc.setFillColor(248, 249, 251);
  doc.setDrawColor(229, 231, 236);

  doc.roundedRect(
    x,
    y,
    width,
    height,
    3,
    3,
    "FD",
  );

  if (!rows.length) {
    doc.setFont(
      "helvetica",
      "normal",
    );

    doc.setFontSize(8);
    doc.setTextColor(
      156,
      163,
      175,
    );

    doc.text(
      escapePdfText(
        t("charts.appointments.noData"),
      ),
      x + width / 2,
      y + height / 2,
      {
        align: "center",
      },
    );

    return y + height;
  }

  const total = rows.reduce(
    (sum, item) =>
      sum +
      (Number(item.count) || 0),
    0,
  );

  let rowY =
    y + headerHeight + 5;

  rows.forEach((item) => {
    const count =
      Number(item.count) || 0;

    const percentage =
      total > 0
        ? (count / total) * 100
        : 0;

    const label =
      formatStatusLabel(
        item.status,
      );

    const barX = x + 45;
    const barWidth = width - 75;
    const barHeight = 4;

    /* Label */

    doc.setFont(
      "helvetica",
      "normal",
    );

    doc.setFontSize(7.5);
    doc.setTextColor(
      75,
      85,
      99,
    );

    doc.text(
      escapePdfText(label),
      x + 6,
      rowY + 2,
    );

    /* Background bar */

    doc.setFillColor(
      229,
      231,
      236,
    );

    doc.roundedRect(
      barX,
      rowY - 1,
      barWidth,
      barHeight,
      1.5,
      1.5,
      "F",
    );

    /* Progress */

    if (percentage > 0) {
      doc.setFillColor(
        12,
        127,
        212,
      );

      doc.roundedRect(
        barX,
        rowY - 1,
        Math.max(
          (barWidth * percentage) /
            100,
          1.5,
        ),
        barHeight,
        1.5,
        1.5,
        "F",
      );
    }

    /* Value */

    doc.setFont(
      "helvetica",
      "bold",
    );

    doc.setFontSize(7);
    doc.setTextColor(
      31,
      41,
      55,
    );

    doc.text(
      `${count} (${Math.round(
        percentage,
      )}%)`,
      x + width - 6,
      rowY + 2,
      {
        align: "right",
      },
    );

    rowY += rowHeight;
  });

  return y + height;
}

/* ─────────────────────────────────────────────
   Footer
   ───────────────────────────────────────────── */

function addFooter(doc) {
  const t = getTranslation();

  const pageWidth =
    doc.internal.pageSize.getWidth();

  const pageHeight =
    doc.internal.pageSize.getHeight();

  const margin = 15;

  doc.setDrawColor(
    229,
    231,
    236,
  );

  doc.line(
    margin,
    pageHeight - 18,
    pageWidth - margin,
    pageHeight - 18,
  );

  doc.setFont(
    "helvetica",
    "normal",
  );

  doc.setFontSize(7);
  doc.setTextColor(
    156,
    163,
    175,
  );

  const generatedDate =
    new Intl.DateTimeFormat(
      getCurrentLocale(),
    ).format(new Date());

  doc.text(
    escapePdfText(
      t("pdf.generatedOn", {
        date: generatedDate,
      }),
    ),
    margin,
    pageHeight - 11,
  );
}

/* ─────────────────────────────────────────────
   Main PDF
   ───────────────────────────────────────────── */

export function generateReportPdf(
  report,
  clinicName = "My Clinic",
) {
  const t = getTranslation();

  if (!report) {
    throw new Error(
      t("pdf.errors.reportDataRequired"),
    );
  }

  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth =
    doc.internal.pageSize.getWidth();

  const pageHeight =
    doc.internal.pageSize.getHeight();

  const margin = 15;

  const contentWidth =
    pageWidth - margin * 2;

  let y = 18;

  /* ── Header ─────────────────────────────── */

  doc.setFont(
    "helvetica",
    "bold",
  );

  doc.setFontSize(20);

  doc.setTextColor(
    12,
    127,
    212,
  );

  doc.text(
    clinicName || "My Clinic",
    margin,
    y,
  );

  y += 9;

  doc.setFont(
    "helvetica",
    "normal",
  );

  doc.setFontSize(10);

  doc.setTextColor(
    107,
    114,
    128,
  );

  doc.text(
    escapePdfText(
      t("pdf.reportsAnalytics"),
    ),
    margin,
    y,
  );

  y += 7;

  doc.setDrawColor(
    229,
    231,
    236,
  );

  doc.line(
    margin,
    y,
    pageWidth - margin,
    y,
  );

  y += 10;

  /* ── Period ────────────────────────────── */

  doc.setFont(
    "helvetica",
    "bold",
  );

  doc.setFontSize(11);

  doc.setTextColor(
    31,
    41,
    55,
  );

  doc.text(
    escapePdfText(
      t("pdf.reportPeriod"),
    ),
    margin,
    y,
  );

  y += 6;

  doc.setFont(
    "helvetica",
    "normal",
  );

  doc.setFontSize(9);

  doc.setTextColor(
    107,
    114,
    128,
  );

  doc.text(
    `${formatDate(
      report.period?.startDate,
    )} — ${formatDate(
      report.period?.endDate,
    )}`,
    margin,
    y,
  );

  y += 12;

  /* ── KPI ───────────────────────────────── */

  y = addSectionTitle(
    doc,
    t("pdf.keyPerformanceIndicators"),
    margin,
    y,
  );

  const kpiGap = 4;

  const kpiWidth =
    (contentWidth -
      kpiGap * 3) /
    4;

  const kpis = [
    {
      label: t("kpis.revenue"),
      value: formatCurrency(
        report.revenue?.total,
      ),
      change: formatChange(
        report.revenue?.change,
        t,
      ),
    },
    {
      label: t("kpis.visits"),
      value:
        report.visits?.total ?? 0,
      change: formatChange(
        report.visits?.change,
        t,
      ),
    },
    {
      label: t("kpis.appointments"),
      value:
        report.appointments?.total ??
        0,
      change: formatChange(
        report.appointments?.change,
        t,
      ),
    },
    {
      label: t("kpis.newPatients"),
      value:
        report.patients?.newPatients ??
        0,
      change: formatChange(
        report.patients?.change,
        t,
      ),
    },
  ];

  kpis.forEach((kpi, index) => {
    addKpi(
      doc,
      kpi,
      margin +
        index *
          (kpiWidth + kpiGap),
      y,
      kpiWidth,
    );
  });

  y += 40;

  /* ── Financial + Clinical ─────────────── */

  y = addSectionTitle(
    doc,
    t("pdf.financialClinicalSummary"),
    margin,
    y,
  );

  const summaryWidth =
    contentWidth / 2 - 3;

  const summaryHeight = 40;

  /* Financial */

  doc.setFillColor(
    248,
    249,
    251,
  );

  doc.setDrawColor(
    229,
    231,
    236,
  );

  doc.roundedRect(
    margin,
    y,
    summaryWidth,
    summaryHeight,
    3,
    3,
    "FD",
  );

  let financialY = y + 10;

  financialY = addSummaryRow(
    doc,
    t("financialSummary.totalBilled"),
    formatCurrency(
      report.financial?.totalBilled,
    ),
    margin + 6,
    financialY,
    summaryWidth - 12,
  );

  financialY = addSummaryRow(
    doc,
    t("financialSummary.paid"),
    formatCurrency(
      report.financial?.paid,
    ),
    margin + 6,
    financialY,
    summaryWidth - 12,
  );

  addSummaryRow(
    doc,
    t("financialSummary.outstanding"),
    formatCurrency(
      report.financial?.outstanding,
    ),
    margin + 6,
    financialY,
    summaryWidth - 12,
  );

  /* Clinical */

  const clinicalX =
    margin + summaryWidth + 6;

  doc.setFillColor(
    248,
    249,
    251,
  );

  doc.setDrawColor(
    229,
    231,
    236,
  );

  doc.roundedRect(
    clinicalX,
    y,
    summaryWidth,
    summaryHeight,
    3,
    3,
    "FD",
  );

  let clinicalY = y + 10;

  clinicalY = addSummaryRow(
    doc,
    t("clinicalActivity.activities.visits"),
    report.visits?.total ?? 0,
    clinicalX + 6,
    clinicalY,
    summaryWidth - 12,
  );

  clinicalY = addSummaryRow(
    doc,
    t(
      "clinicalActivity.activities.prescriptions",
    ),
    report.prescriptions ?? 0,
    clinicalX + 6,
    clinicalY,
    summaryWidth - 12,
  );

  addSummaryRow(
    doc,
    t(
      "clinicalActivity.activities.labOrders",
    ),
    report.labOrders ?? 0,
    clinicalX + 6,
    clinicalY,
    summaryWidth - 12,
  );

  y += summaryHeight + 14;

  /* ── Revenue Overview ─────────────────── */

  y = addSectionTitle(
    doc,
    t("sections.revenueOverview"),
    margin,
    y,
  );

  y = addRevenueChart(
    doc,
    report.revenueByDay ?? [],
    margin,
    y,
    contentWidth,
  );

  y += 12;

  /* ── Appointment Breakdown ────────────── */

  const appointmentRows =
    report.appointments?.status ?? [];

  const appointmentHeight =
    Math.max(
      appointmentRows.length,
      1,
    ) *
      10 +
    16;

  const appointmentSectionHeight =
    8 + appointmentHeight;

  /*
   * Check available space BEFORE rendering
   * the section title.
   */

  if (
    y + appointmentSectionHeight >
    pageHeight - 25
  ) {
    addFooter(doc);

    doc.addPage();

    y = 20;
  }

  /* Title and chart stay together */

  y = addSectionTitle(
    doc,
    t("sections.appointmentBreakdown"),
    margin,
    y,
  );

  addAppointmentBreakdown(
    doc,
    appointmentRows,
    margin,
    y,
    contentWidth,
  );

  /* ── Footer ───────────────────────────── */

  addFooter(doc);

  return doc;
}