import { useMemo } from "react";
import { useTranslation } from "react-i18next";

import styles from "./RevenueChart.module.css";

function formatCurrency(value, language) {
  const locale = language?.startsWith("fr")
    ? "fr-DZ"
    : "en-DZ";

  return `${Number(value ?? 0).toLocaleString(locale)} D.A`;
}

function formatDateLabel(date, language) {
  const parsed = new Date(`${date}T00:00:00`);

  if (Number.isNaN(parsed.getTime())) {
    return date;
  }

  const locale = language?.startsWith("fr")
    ? "fr-DZ"
    : "en-DZ";

  return new Intl.DateTimeFormat(locale, {
    month: "short",
    day: "numeric",
  }).format(parsed);
}

export default function RevenueChart({ data = [] }) {
  const { t, i18n } = useTranslation("reports");

  const language = i18n.resolvedLanguage || "en";

  const chart = useMemo(() => {
    if (!data.length) {
      return null;
    }

    const width = 720;
    const height = 280;

    const padding = {
      top: 20,
      right: 20,
      bottom: 40,
      left: 70,
    };

    const chartWidth =
      width - padding.left - padding.right;

    const chartHeight =
      height - padding.top - padding.bottom;

    const values = data.map(
      (item) => Number(item.revenue) || 0,
    );

    const maxValue = Math.max(...values, 0);

    const yMax =
      maxValue === 0
        ? 100
        : Math.ceil(maxValue / 1000) * 1000;

    const points = data.map((item, index) => {
      const x =
        data.length === 1
          ? padding.left + chartWidth / 2
          : padding.left +
            (index / (data.length - 1)) * chartWidth;

      const value = Number(item.revenue) || 0;

      const y =
        padding.top +
        chartHeight -
        (value / yMax) * chartHeight;

      return {
        ...item,
        value,
        x,
        y,
      };
    });

    const linePath = points
      .map(
        (point, index) =>
          `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`,
      )
      .join(" ");

    const areaPath = [
      `M ${points[0].x} ${
        padding.top + chartHeight
      }`,
      ...points.map(
        (point) => `L ${point.x} ${point.y}`,
      ),
      `L ${
        points[points.length - 1].x
      } ${padding.top + chartHeight}`,
      "Z",
    ].join(" ");

    const gridLines = Array.from(
      { length: 5 },
      (_, index) => {
        const value =
          yMax - (yMax / 4) * index;

        const y =
          padding.top +
          (chartHeight / 4) * index;

        return {
          value,
          y,
        };
      },
    );

    return {
      width,
      height,
      padding,
      points,
      linePath,
      areaPath,
      gridLines,
    };
  }, [data]);

  if (!chart) {
    return (
      <div className={styles.empty}>
        {t("charts.revenue.noData")}
      </div>
    );
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.chart}>
        <svg
          viewBox={`0 0 ${chart.width} ${chart.height}`}
          role="img"
          aria-label={t(
            "charts.revenue.ariaLabel",
          )}
        >
          {/* ── Grid ───────────────────────── */}

          {chart.gridLines.map((line) => (
            <g key={line.y}>
              <line
                x1={chart.padding.left}
                x2={
                  chart.width -
                  chart.padding.right
                }
                y1={line.y}
                y2={line.y}
                className={styles.gridLine}
              />

              <text
                x={chart.padding.left - 12}
                y={line.y + 4}
                textAnchor="end"
                className={styles.axisLabel}
              >
                {formatCurrency(
                  line.value,
                  language,
                )}
              </text>
            </g>
          ))}

          {/* ── Area ───────────────────────── */}

          <path
            d={chart.areaPath}
            className={styles.area}
          />

          {/* ── Revenue Line ──────────────── */}

          <path
            d={chart.linePath}
            className={styles.line}
            fill="none"
          />

          {/* ── Data Points ───────────────── */}

          {chart.points.map((point) => (
            <g key={point.date}>
              <circle
                cx={point.x}
                cy={point.y}
                r="4"
                className={styles.point}
              />

              <title>
                {formatDateLabel(
                  point.date,
                  language,
                )}
                :{" "}
                {formatCurrency(
                  point.value,
                  language,
                )}
              </title>
            </g>
          ))}

          {/* ── X Axis ────────────────────── */}

          {chart.points.map(
            (point, index) => {
              const shouldShow =
                chart.points.length <= 7 ||
                index === 0 ||
                index ===
                  chart.points.length - 1 ||
                index %
                  Math.ceil(
                    chart.points.length / 6,
                  ) === 0;

              if (!shouldShow) {
                return null;
              }

              return (
                <text
                  key={`label-${point.date}`}
                  x={point.x}
                  y={
                    chart.height -
                    chart.padding.bottom +
                    24
                  }
                  textAnchor="middle"
                  className={styles.axisLabel}
                >
                  {formatDateLabel(
                    point.date,
                    language,
                  )}
                </text>
              );
            },
          )}
        </svg>
      </div>
    </div>
  );
}