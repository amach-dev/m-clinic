import i18n from "../../../i18n/i18n";

/* ================================================================== */
/*  Translation                                                       */
/* ================================================================== */

function getTranslation() {
  return i18n.getFixedT(
    i18n.resolvedLanguage,
    "appointments",
  );
}

/* ================================================================== */
/*  Helpers                                                           */
/* ================================================================== */

function escapeHtml(value = "") {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function getPatientName(patient) {
  const t = getTranslation();

  return (
    patient?.fullName?.trim() ||
    t("visit.create.patient.unknown")
  );
}

function normalizeAgeUnit(unit) {
  const normalized = String(unit ?? "")
    .trim()
    .toLowerCase();

  switch (normalized) {
    case "year":
    case "years":
    case "y":
      return "year";

    case "month":
    case "months":
    case "m":
      return "month";

    case "day":
    case "days":
    case "d":
      return "day";

    default:
      return null;
  }
}

function getPatientAge(patient) {
  const age = patient?.age;

  if (age === null || age === undefined || age === "") {
    return "";
  }

  if (typeof age === "object") {
    const value = age.value ?? "";
    const unit = normalizeAgeUnit(age.unit);

    if (value === "") {
      return "";
    }

    if (!unit) {
      return `${value} ${age.unit ?? ""}`.trim();
    }

    const t = getTranslation();

    return t(`printLabRequest.ageUnits.${unit}`, {
      count: Number(value),
    });
  }

  const value = Number(age);

  if (!Number.isFinite(value)) {
    return `${age} yrs`;
  }

  const t = getTranslation();

  return t("printLabRequest.ageUnits.year", {
    count: value,
  });
}

function buildTestRows(labOrders) {
  return labOrders
    .map((lab, index) => {
      const testName = lab.testName.trim();
      const instructions = lab.instructions?.trim() || "";

      return `
        <article class="test-item">

          <div class="test-header">

            <span class="test-index">
              ${index + 1}.
            </span>

            <div class="test-main">

              <div class="test-name">
                ${escapeHtml(testName)}
              </div>

              ${
                instructions
                  ? `
                    <div class="test-instructions">
                      ${escapeHtml(instructions)}
                    </div>
                  `
                  : ""
              }

            </div>

          </div>

        </article>
      `;
    })
    .join("");
}

/* ================================================================== */
/*  Document builder                                                  */
/* ================================================================== */

function buildLabRequestHtml({
  patient,
  completedAt,
  clinicName = "Clinic",
  clinicSlogan = "",
  clinicPhone = "",
  clinicPhone2 = "",
  clinicAddress = "",
  doctorName = "",
  doctorSpecialty = "",
  clinicLogo = "",
  labPages = [],
}) {
  const t = getTranslation();

  const patientName = getPatientName(patient);
  const patientAge = getPatientAge(patient);

  // Keep completedAt exactly as provided.
  const date = completedAt;

  const phoneNumbers = [clinicPhone, clinicPhone2]
    .map((phone) => phone?.trim())
    .filter(Boolean);

  const currentLanguage =
    i18n.resolvedLanguage?.startsWith("fr")
      ? "fr"
      : "en";

  const doctorPrefix = t("printLabRequest.doctorPrefix");

  const html = `
    <!DOCTYPE html>

    <html lang="${currentLanguage}">

      <head>

        <meta charset="UTF-8" />

        <meta
          name="viewport"
          content="width=device-width, initial-scale=1.0"
        />

        <title>
          ${escapeHtml(
            t("printLabRequest.htmlTitle", {
              patient: patientName,
            }),
          )}
        </title>

        <style>

          * {
            box-sizing: border-box;
            margin: 0;
            padding: 0;
          }

          :root {
            --primary: #3b78b5;
            --primary-dark: #2f679d;
            --blue-soft: #eaf4fb;
            --blue-softer: #f4f9fc;
            --text-primary: #26343f;
            --text-secondary: #687680;
            --border: #dce6ed;
            --border-soft: #edf2f5;
            --paper: #fff;
          }

          html,
          body {
            width: 100%;
            min-height: 100%;
          }

          body {
            background: #eef3f7;
            color: var(--text-primary);
            font-family:
              Arial,
              Helvetica,
              sans-serif;
            letter-spacing: normal;
            text-transform: none;

            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }

          .request,
          .request * {
            letter-spacing: normal;
            text-transform: none;
          }

          .request {
            position: relative;

            width: 210mm;
            min-height: 297mm;

            margin: 24px auto;

            overflow: hidden;

            background: var(--paper);

            page-break-after: always;
            break-after: page;
          }

          .background {
            position: absolute;

            left: 0;

            width: 100%;

            pointer-events: none;

            z-index: 0;
          }

          .header-background {
            top: 0;
            height: 54mm;
          }

          .footer-background {
            bottom: 0;
            height: 43mm;
          }

          .background svg {
            display: block;

            width: 100%;
            height: 100%;
          }

          .shape-main {
            fill: var(--blue-soft);
          }

          .shape-secondary {
            fill: #f2f8fc;
          }

          .watermark {
            position: absolute;

            top: 50%;
            left: 50%;

            width: 92mm;
            height: 92mm;

            transform: translate(-50%, -50%);

            opacity: 0.035;

            z-index: 0;

            pointer-events: none;
          }

          .watermark img,
          .logo img {
            display: block;
            width: 100%;
            height: 100%;
            object-fit: contain;
          }

          .content {
            position: relative;

            z-index: 2;

            min-height: 297mm;

            padding:
              14mm
              17mm
              8mm;

            display: flex;
            flex-direction: column;
          }

          .header {
            min-height: 36mm;

            display: flex;
            align-items: flex-start;
            justify-content: space-between;
          }

          .doctor-block {
            display: flex;
            align-items: flex-start;

            gap: 5mm;

            max-width: 120mm;
          }

          .logo {
            width: 24mm;
            height: 24mm;

            display: flex;

            flex-shrink: 0;
          }

          .doctor-info {
            padding-top: 1mm;
          }

          .doctor-name {
            color: var(--primary);

            font-size: 23px;
            line-height: 1.15;

            font-weight: 700;

            margin-bottom: 2mm;
          }

          .doctor-specialty {
            color: var(--text-secondary);

            font-size: 11px;
            line-height: 1.5;
            letter-spacing: normal;
            text-transform: none;
          }

          .clinic-header {
            max-width: 70mm;

            padding-top: 2mm;

            text-align: right;
          }

          .clinic-name {
            color: var(--text-primary);

            font-size: 17px;
            line-height: 1.3;

            font-weight: 700;

            margin-bottom: 2mm;
          }

          .clinic-address {
            color: var(--text-secondary);

            font-size: 9px;
            line-height: 1.5;
          }

          .patient-section {
            margin-top: 3mm;

            padding-bottom: 4mm;

            border-bottom: 1px solid var(--border);
          }

          .section-label {
            display: block;

            margin-bottom: 4mm;

            color: var(--primary);

            font-size: 10px;
            line-height: 1;
            font-weight: 700;
            letter-spacing: normal;
            text-transform: none;
          }

          .patient-grid {
            display: grid;

            grid-template-columns:
              minmax(0, 1fr)
              35mm
              40mm;

            gap: 7mm;
          }

          .field-label {
            display: block;

            margin-bottom: 1.2mm;

            color: var(--text-secondary);

            font-size: 8.5px;
            line-height: 1.2;
            font-weight: 600;
            letter-spacing: normal;
            text-transform: none;
          }

          .field-value {
            color: var(--text-primary);

            font-size: 12px;
            line-height: 1.4;

            font-weight: 500;

            word-break: break-word;
          }

          .document-title {
            display: flex;
            align-items: center;

            gap: 4mm;

            margin-top: 5mm;
            margin-bottom: 5mm;
          }

          .title-line {
            flex: 1;

            height: 1px;

            background: var(--border);
          }

          .title-text {
            color: var(--primary);

            font-size: 15px;
            line-height: 1;
            font-weight: 700;
            letter-spacing: normal;
            text-transform: none;

            white-space: nowrap;
          }

          .tests {
            flex: none;

            min-height: 20mm;
          }

          .test-item {
            break-inside: avoid;
            page-break-inside: avoid;

            padding-bottom: 3.8mm;
            margin-bottom: 3.8mm;

            border-bottom: 1px dotted #aebac3;
          }

          .test-item:last-child {
            border-bottom: none;

            margin-bottom: 0;
            padding-bottom: 0;
          }

          .test-header {
            display: flex;
            align-items: flex-start;

            gap: 2mm;

            width: 100%;
          }

          .test-index {
            flex: 0 0 auto;

            font-size: 10px;
            line-height: 1.5;

            font-weight: 700;
          }

          .test-main {
            flex: 1;

            min-width: 0;
          }

          .test-name {
            color: var(--text-primary);

            font-size: 11px;
            line-height: 1.45;

            font-weight: 700;
            text-transform: none;
          }

          .test-instructions {
            margin-top: 1mm;

            padding-left: 0.5mm;

            color: var(--text-secondary);

            font-size: 10px;
            line-height: 1.5;
          }

          .empty-tests {
            color: var(--text-secondary);

            font-size: 10px;
            line-height: 1.5;
          }

          .signature {
            display: flex;
            justify-content: flex-end;
            margin-top: 6mm;
            margin-bottom: 0;
          }

          .signature-box {
            width: 48mm;

            text-align: center;
          }

          .signature-space {
            height: 13mm;

            margin-bottom: 2mm;

            border-bottom: 1px solid #59646c;
          }

          .signature-label {
            color: var(--text-primary);

            font-size: 9px;
            line-height: 1.3;
            font-weight: 700;
            letter-spacing: normal;
            text-transform: none;
          }

          .signature-doctor {
            margin-top: 1mm;

            color: var(--text-secondary);

            font-size: 9px;
            line-height: 1.4;
          }

          .footer {
            position: relative;

            min-height: 18mm;

            margin-top: auto;

            padding-top: 14mm;

            display: flex;
            align-items: center;

            gap: 8mm;
          }

          .footer-brand {
            flex: 0 0 auto;

            max-width: 50mm;

            padding-left: 2mm;
          }

          .footer-clinic-name {
            color: var(--primary);

            font-size: 15px;
            line-height: 1.3;
            font-weight: 700;

            letter-spacing: 0.5px;
          }

          .footer-slogan {
            margin-top: 1mm;

            color: var(--text-secondary);

            font-size: 8px;
            line-height: 1.4;
            letter-spacing: normal;
            text-transform: none;
          }

          .footer-divider {
            width: 1px;
            height: 11mm;

            flex-shrink: 0;

            background: rgba(59, 120, 181, 0.28);
          }

          .footer-details {
            flex: 1;

            display: flex;
            flex-direction: column;

            gap: 1.5mm;

            padding-right: 2mm;
          }

          .footer-row {
            display: flex;
            align-items: flex-start;

            gap: 3mm;

            color: var(--text-secondary);

            font-size: 8.5px;

            line-height: 1.45;
          }

          .footer-label {
            flex-shrink: 0;

            color: var(--text-primary);

            font-size: 8px;
            line-height: 1.45;
            font-weight: 700;
            letter-spacing: normal;
            text-transform: none;
          }

          .footer-value {
            word-break: break-word;
          }

          @page {
            size: A4;
            margin: 0;
          }

          @media print {

            html,
            body {
              width: 210mm;
              min-height: 297mm;

              margin: 0;
              padding: 0;

              background: #fff;
            }

            .request {
              width: 210mm;
              min-height: 297mm;

              margin: 0;

              box-shadow: none;
            }

            .request:last-of-type {
              page-break-after: auto;
              break-after: auto;
            }
          }

        </style>

      </head>

      <body>

        <main class="request">

          <div class="background header-background">

            <svg
              viewBox="0 0 800 205"
              preserveAspectRatio="none"
              aria-hidden="true"
            >

              <path
                class="shape-secondary"
                d="
                  M0 0
                  H800
                  V38
                  C710 55 635 70 550 76
                  C430 85 330 82 240 58
                  C145 33 75 30 0 57
                  Z
                "
              />

              <path
                class="shape-main"
                d="
                  M0 0
                  H575
                  C590 56 565 94 510 125
                  C442 163 343 176 245 145
                  C145 114 70 116 0 150
                  Z
                "
              />

            </svg>

          </div>

          <div class="background footer-background">

            <svg
              viewBox="0 0 800 165"
              preserveAspectRatio="none"
              aria-hidden="true"
            >

              <path
                class="shape-secondary"
                d="
                  M0 72
                  C90 35 155 38 235 67
                  C325 99 410 102 505 75
                  C620 42 700 44 800 24
                  V165
                  H0
                  Z
                "
              />

              <path
                class="shape-main"
                d="
                  M0 93
                  C85 47 160 52 252 80
                  C340 107 435 112 530 88
                  C635 61 717 61 800 46
                  V165
                  H0
                  Z
                "
              />

            </svg>

          </div>

          ${
            clinicLogo
              ? `
                <div class="watermark">

                  <img
                    src="${escapeHtml(clinicLogo)}"
                    alt=""
                  />

                </div>
              `
              : ""
          }

          <div class="content">

            <header class="header">

              <div class="doctor-block">

                ${
                  clinicLogo
                    ? `
                      <div class="logo">

                        <img
                          src="${escapeHtml(clinicLogo)}"
                          alt="${escapeHtml(clinicName)}"
                        />

                      </div>
                    `
                    : ""
                }

                <div class="doctor-info">

                  <div class="doctor-name">

                    ${escapeHtml(doctorPrefix)}
                    ${doctorName ? ` ${escapeHtml(doctorName)}` : ""}

                  </div>

                  ${
                    doctorSpecialty
                      ? `
                        <div class="doctor-specialty">
                          ${escapeHtml(doctorSpecialty)}
                        </div>
                      `
                      : ""
                  }

                </div>

              </div>

              <div class="clinic-header">

                <div class="clinic-name">
                  ${escapeHtml(clinicName)}
                </div>

                ${
                  clinicAddress
                    ? `
                      <div class="clinic-address">
                        ${escapeHtml(clinicAddress)}
                      </div>
                    `
                    : ""
                }

              </div>

            </header>

            <section class="patient-section">

              <span class="section-label">

                ${escapeHtml(
                  t("printLabRequest.patientInformation"),
                )}

              </span>

              <div class="patient-grid">

                <div>

                  <span class="field-label">
                    ${escapeHtml(
                      t("printLabRequest.patient"),
                    )}
                  </span>

                  <div class="field-value">
                    ${escapeHtml(patientName)}
                  </div>

                </div>

                <div>

                  <span class="field-label">
                    ${escapeHtml(
                      t("printLabRequest.age"),
                    )}
                  </span>

                  <div class="field-value">
                    ${escapeHtml(patientAge || "-")}
                  </div>

                </div>

                <div>

                  <span class="field-label">
                    ${escapeHtml(
                      t("printLabRequest.date"),
                    )}
                  </span>

                  <div class="field-value">
                    ${escapeHtml(date)}
                  </div>

                </div>

              </div>

            </section>

            <div class="document-title">

              <div class="title-line"></div>

              <div class="title-text">

                ${escapeHtml(
                  t("printLabRequest.documentTitle"),
                )}

              </div>

              <div class="title-line"></div>

            </div>

            <section class="tests">

              ${
                "__LAB_REQUEST_TESTS__"
              }

            </section>

            <section class="signature">

              <div class="signature-box">

                <div class="signature-space"></div>

                <div class="signature-label">

                  ${escapeHtml(
                    t("printLabRequest.signature"),
                  )}

                </div>

                <div class="signature-doctor">

                  ${
                    doctorName
                      ? `
                        ${escapeHtml(doctorPrefix)}
                        ${escapeHtml(` ${doctorName}`)}
                      `
                      : escapeHtml(
                          t("printLabRequest.doctor"),
                        )
                  }

                </div>

              </div>

            </section>

            <footer class="footer">

              <div class="footer-brand">

                <div class="footer-clinic-name">

                  ${escapeHtml(clinicName)}

                </div>

                ${
                  clinicSlogan
                    ? `
                      <div class="footer-slogan">

                        ${escapeHtml(clinicSlogan)}

                      </div>
                    `
                    : ""
                }

              </div>

              <div class="footer-divider"></div>

              <div class="footer-details">

                ${
                  phoneNumbers.length
                    ? `
                      <div class="footer-row">

                        <span class="footer-label">

                          ${escapeHtml(
                            t("printLabRequest.tel"),
                          )}

                        </span>

                        <span class="footer-value">

                          ${escapeHtml(
                            phoneNumbers.join(" / "),
                          )}

                        </span>

                      </div>
                    `
                    : ""
                }

                ${
                  clinicAddress
                    ? `
                      <div class="footer-row">

                        <span class="footer-label">

                          ${escapeHtml(
                            t("printLabRequest.address"),
                          )}

                        </span>

                        <span class="footer-value">

                          ${escapeHtml(clinicAddress)}

                        </span>

                      </div>
                    `
                    : ""
                }

              </div>

            </footer>

          </div>

        </main>

      </body>

    </html>
  `;

  const pageStart = html.indexOf('<main class="request">');
  const pageEnd = html.indexOf("</main>", pageStart) + "</main>".length;
  const pageTemplate = html.slice(pageStart, pageEnd);
  const pageMarkup = labPages
    .map((pageOrders) =>
      pageTemplate.replace(
        "__LAB_REQUEST_TESTS__",
        buildTestRows(pageOrders),
      ),
    )
    .join("");

  return (
    html.slice(0, pageStart) +
    pageMarkup +
    html.slice(pageEnd)
  );
}

export function printLabRequest({
  patient,
  completedAt,
  labOrders = [],
  clinicName = "Clinic",
  clinicSlogan = "",
  clinicPhone = "",
  clinicPhone2 = "",
  clinicAddress = "",
  doctorName = "",
  doctorSpecialty = "",
  clinicLogo = "",
  labPages,
}) {
  const t = getTranslation();

  const validLabOrders = labOrders.filter(
    (lab) => lab?.testName?.trim(),
  );

  if (!validLabOrders.length) {
    throw new Error(
      t("printLabRequest.errors.noTests"),
    );
  }

  const validLabPages =
    labPages === undefined
      ? [validLabOrders]
      : labPages
          .map((page) =>
            page.filter((lab) => lab?.testName?.trim()),
          )
          .filter((page) => page.length > 0);

  if (!validLabPages.length) {
    throw new Error(
      t("printLabRequest.errors.noTests"),
    );
  }

  const html = buildLabRequestHtml({
    patient,
    completedAt,
    clinicName,
    clinicSlogan,
    clinicPhone,
    clinicPhone2,
    clinicAddress,
    doctorName,
    doctorSpecialty,
    clinicLogo,
    labPages: validLabPages,
  });

  const printFrame = document.createElement("iframe");

  printFrame.setAttribute(
    "title",
    t("printLabRequest.documentTitle"),
  );

  printFrame.style.position = "fixed";
  printFrame.style.right = "0";
  printFrame.style.bottom = "0";
  printFrame.style.width = "1px";
  printFrame.style.height = "1px";
  printFrame.style.border = "0";
  printFrame.style.opacity = "0";
  printFrame.style.pointerEvents = "none";

  document.body.appendChild(printFrame);

  const printDocument = printFrame.contentDocument;
  const printWindow = printFrame.contentWindow;

  if (!printDocument || !printWindow) {
    printFrame.remove();

    throw new Error(
      t("printLabRequest.errors.preparePrint"),
    );
  }

  printWindow.addEventListener(
    "afterprint",
    () => printFrame.remove(),
    { once: true },
  );

  printDocument.open();
  printDocument.write(html);
  printDocument.close();

  printFrame.onload = () => {
    printWindow.focus();
    printWindow.print();
  };
}