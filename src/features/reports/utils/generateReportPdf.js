import jsPDF from "jspdf";
import i18n from "../../../i18n/i18n";

/* ─────────────────────────────────────────────
   Translation
   ───────────────────────────────────────────── */

function getTranslation() {
  return i18n.getFixedT(
    i18n.resolvedLanguage,
    "reports",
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
  return String(value)
    .replace(/[\u00a0\u202f]/g, " ")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/[\u2010-\u2015\u2212]/g, "-")
    .replace(/\u2026/g, "...")
    .replace(/[\u200b-\u200d\ufeff]/g, "");
}

function formatNumber(value, options = {}) {
  const number = Number(value ?? 0);

  return escapePdfText(
    new Intl.NumberFormat(getCurrentLocale(), {
      maximumFractionDigits: 0,
      ...options,
    }).format(Number.isFinite(number) ? number : 0),
  );
}

function formatCurrency(value) {
  return `${formatNumber(value, { maximumFractionDigits: 2 })} D.A`;
}

function formatPercentage(value) {
  return `${formatNumber(value, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  })}%`;
}

function formatDate(date) {
  if (!date) {
    return "";
  }

  const parsed = new Date(`${date}T00:00:00`);

  if (Number.isNaN(parsed.getTime())) {
    return date;
  }

  return new Intl.DateTimeFormat(getCurrentLocale(), {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(parsed);
}

function formatExclusiveEndDate(exclusiveEndDate) {
  if (!exclusiveEndDate) {
    return "";
  }

  const parsed = new Date(`${exclusiveEndDate}T00:00:00`);

  if (Number.isNaN(parsed.getTime())) {
    return exclusiveEndDate;
  }

  parsed.setDate(parsed.getDate() - 1);

  return new Intl.DateTimeFormat(getCurrentLocale(), {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(parsed);
}

function addSectionTitle(doc, title, x, y) {
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(31, 41, 55);
  doc.text(escapePdfText(title), x, y);

  return y + 8;
}

function addFinancialSummaryTable(
  doc,
  financial,
  x,
  y,
  width,
) {
  const t = getTranslation();
  const rowHeight = 13;
  const rows = [
    {
      label: t("financialSummary.totalBilled"),
      description: t("financialSummary.issuedBasis"),
      amount: financial?.invoicesCreatedAmount,
      count: financial?.invoicesCreatedCount,
    },
    {
      label: t("financialSummary.paid"),
      description: t("financialSummary.collectedBasis"),
      amount: financial?.collectedAmount,
      count: financial?.collectedCount,
    },
    {
      label: t("financialSummary.outstanding"),
      description: t("financialSummary.outstandingBasis"),
      amount: financial?.outstandingAmount,
      count: financial?.outstandingCount,
    },
  ];
  const height = rows.length * rowHeight + 4;

  doc.setFillColor(248, 249, 251);
  doc.setDrawColor(229, 231, 236);
  doc.roundedRect(x, y, width, height, 3, 3, "FD");

  rows.forEach((row, index) => {
    const rowY = y + 2 + index * rowHeight;

    if (index > 0) {
      doc.setDrawColor(229, 231, 236);
      doc.line(x + 5, rowY, x + width - 5, rowY);
    }

    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(55, 65, 81);
    doc.text(escapePdfText(row.label), x + 6, rowY + 5);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(17, 24, 39);
    doc.text(
      escapePdfText(formatCurrency(row.amount)),
      x + width - 6,
      rowY + 5,
      { align: "right" },
    );

    doc.setFont("helvetica", "normal");
    doc.setFontSize(6.5);
    doc.setTextColor(107, 114, 128);
    doc.text(
      escapePdfText(row.description),
      x + 6,
      rowY + 10,
      { maxWidth: width * 0.62 },
    );
    doc.text(
      `${formatNumber(row.count)} ${t("financialSummary.invoiceCount")}`,
      x + width - 6,
      rowY + 10,
      { align: "right" },
    );
  });

  return y + height;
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
   Patient Analysis Table
   ───────────────────────────────────────────── */

function addPatientAnalysisTable(
  doc,
  analysis,
  x,
  y,
  width,
  pageHeight,
) {
  const t = getTranslation();
  const total = Number(analysis?.total) || 0;
  const rows = [
    {
      label: t("patientAnalysis.male"),
      count: Number(analysis?.maleCount) || 0,
    },
    {
      label: t("patientAnalysis.female"),
      count: Number(analysis?.femaleCount) || 0,
    },
    ...(analysis?.ageGroups ?? []).map((item) => ({
      label: t(`patientAnalysis.ageGroups.${item.ageGroup}`),
      count: Number(item.count) || 0,
    })),
  ];
  const headerHeight = 9;
  const rowHeight = 8;
  const tableHeight = total > 0
    ? headerHeight + rows.length * rowHeight + 4
    : 24;

  if (y + 8 + tableHeight > pageHeight - 25) {
    addFooter(doc);
    doc.addPage();
    y = 20;
  }

  y = addSectionTitle(doc, t("sections.patientAnalysis"), x, y);

  doc.setFillColor(248, 249, 251);
  doc.setDrawColor(229, 231, 236);
  doc.roundedRect(x, y, width, tableHeight, 3, 3, "FD");

  if (!total) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(156, 163, 175);
    doc.text(
      escapePdfText(t("patientAnalysis.noData")),
      x + width / 2,
      y + tableHeight / 2,
      { align: "center" },
    );
    return y + tableHeight;
  }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7);
  doc.setTextColor(75, 85, 99);
  doc.text(escapePdfText(t("patientAnalysis.category")), x + 6, y + 6);
  doc.text(escapePdfText(t("patientAnalysis.count")), x + width - 34, y + 6, { align: "right" });
  doc.text(escapePdfText(t("patientAnalysis.share")), x + width - 6, y + 6, { align: "right" });

  let rowY = y + headerHeight;
  rows.forEach((row, index) => {
    if (index % 2 === 1) {
      doc.setFillColor(252, 252, 253);
      doc.rect(x + 1, rowY, width - 2, rowHeight, "F");
    }

    const share = formatPercentage((row.count / total) * 100);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(55, 65, 81);
    doc.text(escapePdfText(row.label), x + 6, rowY + 5.3, { maxWidth: width * 0.58 });
    doc.text(formatNumber(row.count), x + width - 34, rowY + 5.3, { align: "right" });
    doc.text(share, x + width - 6, rowY + 5.3, { align: "right" });
    rowY += rowHeight;
  });

  return y + tableHeight;
}

/* ─────────────────────────────────────────────
   Doctor Performance Table
   ───────────────────────────────────────────── */

function addDoctorPerformanceTable(
  doc,
  doctors,
  x,
  y,
  width,
  pageHeight,
) {
  const t = getTranslation();
  const title = t("sections.doctorPerformance");
  const headerHeight = 9;
  const rowHeight = 9;
  const columns = [
    { key: "doctor", label: t("doctorPerformance.doctor"), width: 0.30 },
    { key: "total", label: t("doctorPerformance.totalAppointments"), width: 0.16 },
    { key: "completed", label: t("doctorPerformance.completed"), width: 0.13 },
    { key: "cancelled", label: t("doctorPerformance.cancelled"), width: 0.13 },
    { key: "noShow", label: t("doctorPerformance.noShow"), width: 0.12 },
    { key: "rate", label: t("doctorPerformance.completionRate"), width: 0.16 },
  ];

  const drawHeader = () => {
    doc.setFillColor(239, 243, 247);
    doc.setDrawColor(229, 231, 236);
    doc.rect(x, y, width, headerHeight, "FD");

    let columnX = x;

    columns.forEach((column) => {
      const columnWidth = width * column.width;
      doc.setFont("helvetica", "bold");
      doc.setFontSize(6.5);
      doc.setTextColor(75, 85, 99);
      doc.text(
        escapePdfText(column.label),
        columnX + (column.key === "doctor" ? 3 : columnWidth / 2),
        y + 5.8,
        {
          align: column.key === "doctor" ? "left" : "center",
          maxWidth: columnWidth - 4,
        },
      );
      columnX += columnWidth;
    });
  };

  const startTablePage = () => {
    y = addSectionTitle(doc, title, x, y);
    drawHeader();
    y += headerHeight;
  };

  if (y + headerHeight + rowHeight > pageHeight - 24) {
    addFooter(doc);
    doc.addPage();
    y = 20;
  }

  startTablePage();

  if (!doctors.length) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(156, 163, 175);
    doc.text(
      escapePdfText(t("doctorPerformance.noData")),
      x + width / 2,
      y + 8,
      { align: "center" },
    );
    return y + 16;
  }

  doctors.forEach((doctor, index) => {
    if (y + rowHeight > pageHeight - 24) {
      addFooter(doc);
      doc.addPage();
      y = 20;
      startTablePage();
    }

    if (index % 2 === 1) {
      doc.setFillColor(248, 249, 251);
      doc.rect(x, y, width, rowHeight, "F");
    }

    const values = {
      doctor: String(doctor.name ?? ""),
      total: formatNumber(doctor.totalAppointments),
      completed: formatNumber(doctor.completed),
      cancelled: formatNumber(doctor.cancelled),
      noShow: formatNumber(doctor.noShow),
      rate: doctor.completionRate === null || doctor.completionRate === undefined
        ? t("doctorPerformance.notAvailable")
        : formatPercentage(doctor.completionRate),
    };

    let columnX = x;

    columns.forEach((column) => {
      const columnWidth = width * column.width;
      doc.setFont("helvetica", column.key === "doctor" ? "normal" : "bold");
      doc.setFontSize(7);
      doc.setTextColor(55, 65, 81);
      doc.text(
        escapePdfText(values[column.key]),
        columnX + (column.key === "doctor" ? 3 : columnWidth / 2),
        y + 5.8,
        {
          align: column.key === "doctor" ? "left" : "center",
          maxWidth: columnWidth - 4,
        },
      );
      columnX += columnWidth;
    });

    doc.setDrawColor(229, 231, 236);
    doc.line(x, y + rowHeight, x + width, y + rowHeight);
    y += rowHeight;
  });

  return y;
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
    escapePdfText(clinicName || "My Clinic"),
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
    escapePdfText(`${formatDate(
      report.period?.startDate,
    )} — ${formatExclusiveEndDate(
      report.period?.endDate,
    )}`),
    margin,
    y,
  );

  y += 12;

  /* ── Financial Summary ─────────────────── */

  y = addSectionTitle(
    doc,
    t("sections.financialSummary"),
    margin,
    y,
  );

  y = addFinancialSummaryTable(
    doc,
    report.financial,
    margin,
    y,
    contentWidth,
  );

  y += 10;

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

  /* ── Patient Analysis ─────────────────── */

  y = addPatientAnalysisTable(
    doc,
    report.patientAnalysis,
    margin,
    y,
    contentWidth,
    pageHeight,
  );

  addDoctorPerformanceTable(
    doc,
    report.doctorPerformance ?? [],
    margin,
    y + 8,
    contentWidth,
    pageHeight,
  );

  /* ── Footer ───────────────────────────── */

  addFooter(doc);

  return doc;
}