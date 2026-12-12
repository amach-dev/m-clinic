import i18n from "../../../i18n/i18n";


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

function getCurrentLanguage() {
  return i18n.resolvedLanguage?.startsWith("fr") ? "fr" : "en";
}

function getPatientName(patient) {
  const t = getTranslation();
  return patient?.fullName?.trim() || t("visit.create.patient.unknown");
}

function getPatientAge(patient) {
  const age = patient?.age;

  if (age === null || age === undefined || age === "") {
    return null;
  }

  if (typeof age === "object") {
    return {
      value: age.value ?? "",
      unit: age.unit ?? "years",
    };
  }

  return {
    value: age,
    unit: "years",
  };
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

function formatAge(patientAge) {
  if (
    !patientAge ||
    patientAge.value === null ||
    patientAge.value === undefined ||
    patientAge.value === ""
  ) {
    return "";
  }

  const value = Number(patientAge.value);

  if (!Number.isFinite(value)) {
    return `${patientAge.value} ${patientAge.unit ?? ""}`.trim();
  }

  const unit = normalizeAgeUnit(patientAge.unit);

  if (!unit) {
    return `${patientAge.value} ${patientAge.unit ?? ""}`.trim();
  }
  const t = getTranslation();

  return t(`printPrescription.ageUnits.${unit}`, {
    count: value,
  });
}

/* ================================================================== */
/*  Document builder                                                  */
/* ================================================================== */

function buildPrescriptionHtml({
  patient,
  completedAt,
  prescriptions = [],
  clinicName = "",
  clinicSlogan = "",
  clinicPhone = "",
  clinicPhone2 = "",
  clinicAddress = "",
  doctorName = "",
  doctorSpecialty = "",
  clinicLogo = "",
}) {
  const t = getTranslation();
  const patientName = getPatientName(patient);
  const patientAge = formatAge(getPatientAge(patient));
  const date = completedAt;

  const usageDurationPrefix = t("printPrescription.for", {
    duration: "{{duration}}",
    interpolation: {
      escapeValue: false,
    },
  });

  const medicationRows = prescriptions
    .filter((med) => med?.medicineName?.trim())
    .map((med, index) => {
      const medicineName = med.medicineName?.trim() || "";
      const dosage = med.dosage?.trim() || "";
      const frequency = med.frequency?.trim() || "";
      const duration = med.duration?.trim() || "";
      const instructions = med.instructions?.trim() || "";
      const quantity = med.quantity?.toString().trim() || "";

      const usageParts = [];

      if (frequency) {
        usageParts.push(frequency);
      }

      if (duration) {
        usageParts.push(
          t("printPrescription.for", {
            duration,
          }),
        );
      }

      const usageText = usageParts.join(" ");

      return `
        <article class="med-item">

          <div class="med-header">

            <span class="med-index">
              ${index + 1}.
            </span>

            <div class="med-main">

              <div class="med-name">
                ${escapeHtml(medicineName)}

                ${
                  dosage
                    ? `
                      <span class="med-dose">
                        ${escapeHtml(dosage)}
                      </span>
                    `
                    : ""
                }
              </div>

              ${
                usageText
                  ? `
                    <div class="med-usage">
                      ${escapeHtml(usageText)}
                    </div>
                  `
                  : ""
              }

              ${
                instructions
                  ? `
                    <div class="med-instructions">
                      ${escapeHtml(instructions)}
                    </div>
                  `
                  : ""
              }

            </div>

            ${
              quantity
                ? `
                  <div class="med-quantity">
                    ${escapeHtml(quantity)}
                  </div>
                `
                : ""
            }

          </div>

        </article>
      `;
    })
    .join("");

  const phoneNumbers = [clinicPhone, clinicPhone2]
    .map((phone) => phone?.trim())
    .filter(Boolean);

  const currentLanguage = getCurrentLanguage();

  const doctorPrefix = t("printPrescription.doctorPrefix");

  return `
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
            t("printPrescription.htmlTitle", {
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

            --paper: #ffffff;
          }

          html,
          body {
            width: 100%;
            min-height: 100%;
          }

          body {
            font-family:
              Arial,
              Helvetica,
              sans-serif;

            background: #eef3f7;
            color: var(--text-primary);
            letter-spacing: normal;
            text-transform: none;

            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }

          .prescription,
          .prescription * {
            letter-spacing: normal;
            text-transform: none;
          }

          /* ============================================================
             PAGE
             ============================================================ */

          .prescription {
            position: relative;

            width: 210mm;
            min-height: 297mm;

            margin: 24px auto;

            background: var(--paper);

            overflow: hidden;
          }

          /* ============================================================
             DECORATIVE HEADER BACKGROUND
             ============================================================ */

          .header-background {
            position: absolute;

            top: 0;
            left: 0;

            width: 100%;
            height: 54mm;

            z-index: 0;

            pointer-events: none;
          }

          .header-background svg {
            display: block;

            width: 100%;
            height: 100%;
          }

          .header-background .shape-main {
            fill: var(--blue-soft);
          }

          .header-background .shape-secondary {
            fill: #f2f8fc;
          }

          /* ============================================================
             DECORATIVE FOOTER BACKGROUND
             ============================================================ */

          .footer-background {
            position: absolute;

            left: 0;
            bottom: 0;

            width: 100%;
            height: 43mm;

            z-index: 0;

            pointer-events: none;
          }

          .footer-background svg {
            display: block;

            width: 100%;
            height: 100%;
          }

          .footer-background .shape-main {
            fill: var(--blue-soft);
          }

          .footer-background .shape-secondary {
            fill: #f3f8fc;
          }

          /* ============================================================
             WATERMARK
             ============================================================ */

          .page-watermark {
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

          .page-watermark img {
            display: block;

            width: 100%;
            height: 100%;

            object-fit: contain;
          }

          /* ============================================================
             CONTENT
             ============================================================ */

          .content-wrapper {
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

          /* ============================================================
             HEADER
             ============================================================ */

          .header {
            position: relative;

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

          .logo-wrapper {
            width: 24mm;
            height: 24mm;

            display: flex;
            align-items: center;
            justify-content: center;

            flex-shrink: 0;
          }

          .logo-wrapper img {
            display: block;

            width: 100%;
            height: 100%;

            object-fit: contain;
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
            text-align: right;

            max-width: 70mm;

            padding-top: 2mm;
          }

          .clinic-header-name {
            color: var(--text-primary);

            font-size: 17px;
            line-height: 1.3;
            font-weight: 700;

            margin-bottom: 2mm;
          }

          .clinic-header-address {
            color: var(--text-secondary);

            font-size: 9px;
            line-height: 1.5;
          }

          /* ============================================================
             PATIENT INFORMATION
             ============================================================ */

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

          .patient-field {
            min-width: 0;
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

          /* ============================================================
             DOCUMENT TITLE
             ============================================================ */

          .document-title {
            display: flex;
            align-items: center;

            gap: 4mm;

            margin-top: 5mm;
            margin-bottom: 5mm;
          }

          .document-title-line {
            flex: 1;

            height: 1px;

            background: var(--border);
          }

          .document-title-text {
            color: var(--primary);

            font-size: 15px;
            line-height: 1;

            font-weight: 700;

            letter-spacing: normal;
            text-transform: none;

            white-space: nowrap;
          }

          /* ============================================================
             MEDICATIONS
             ============================================================ */

          .medications {
            flex: none;
            min-height: 20mm;
            padding-right: 1mm;
          }

          .med-item {
            break-inside: avoid;
            page-break-inside: avoid;

            padding-bottom: 3.8mm;
            margin-bottom: 3.8mm;

            border-bottom: 1px dotted #aebac3;
          }

          .med-item:last-child {
            border-bottom: none;
            margin-bottom: 0;
            padding-bottom: 0;
          }

          .med-header {
            display: flex;
            align-items: flex-start;

            gap: 2mm;

            width: 100%;
          }

          .med-index {
            flex: 0 0 auto;

            color: var(--text-primary);

            font-size: 10px;
            line-height: 1.5;

            font-weight: 700;
          }

          .med-main {
            flex: 1;
            min-width: 0;
          }

          .med-name {
            color: var(--text-primary);

            font-size: 11px;
            line-height: 1.45;

            font-weight: 700;

            text-transform: uppercase;
          }

          .med-dose {
            color: var(--text-primary);

            font-size: 10.5px;
            line-height: 1.4;

            font-weight: 600;

            margin-left: 1.5mm;

            text-transform: none;
          }

          .med-usage {
            margin-top: 1mm;

            color: var(--text-primary);

            font-size: 10px;
            line-height: 1.5;

            font-weight: 500;
          }

          .med-instructions {
            margin-top: 0.8mm;
            padding-left: 0.5mm;

            color: var(--text-secondary);

            font-size: 10px;
            line-height: 1.5;

            font-weight: 400;
          }

          .med-quantity {
            flex: 0 0 auto;

            min-width: 7mm;

            margin-left: 3mm;

            color: var(--text-primary);

            font-size: 10px;
            line-height: 1.5;

            font-weight: 700;

            text-align: right;
          }

          .empty-medications {
            color: var(--text-secondary);

            font-size: 10px;
            line-height: 1.5;
          }

          /* ============================================================
             SIGNATURE
             ============================================================ */

          .signature-section {
            display: flex;
            justify-content: flex-end;

            margin-top: 6mm;
            margin-bottom: 0mm;
          }

          .signature-box {
            width: 48mm;

            text-align: center;
          }

          .signature-space {
            height: 13mm;

            border-bottom: 1px solid #59646c;

            margin-bottom: 2mm;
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

          /* ============================================================
             FOOTER
             ============================================================ */

          .footer {
            position: relative;

            margin-top: auto;

            min-height: 18mm;

            display: flex;
            align-items: center;

            gap: 8mm;

            padding-top: 14mm;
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

            font-weight: 700;

            letter-spacing: normal;

            text-transform: none;
          }

          .footer-value {
            word-break: break-word;
          }

          /* ============================================================
             PRINT
             ============================================================ */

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

            .prescription {
              width: 210mm;
              min-height: 297mm;

              margin: 0;

              box-shadow: none;

              page-break-after: always;
              break-after: page;
            }

            .prescription:last-of-type {
              page-break-after: auto;
              break-after: auto;
            }

            .content-wrapper {
              min-height: 297mm;
            }
          }

        </style>

      </head>

      <body>

        <div class="prescription">

          <!-- ==========================================================
               HEADER BACKGROUND
          =========================================================== -->

          <div class="header-background">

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

          <!-- ==========================================================
               FOOTER BACKGROUND
          =========================================================== -->

          <div class="footer-background">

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

          <!-- ==========================================================
               WATERMARK
          =========================================================== -->

          ${
            clinicLogo
              ? `
                <div class="page-watermark">

                  <img
                    src="${escapeHtml(clinicLogo)}"
                    alt=""
                  />

                </div>
              `
              : ""
          }

          <!-- ==========================================================
               MAIN CONTENT
          =========================================================== -->

          <div class="content-wrapper">

            <!-- ========================================================
                 HEADER
            ========================================================= -->

            <header class="header">

              <div class="doctor-block">

                ${
                  clinicLogo
                    ? `
                      <div class="logo-wrapper">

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

                <div class="clinic-header-name">
                  ${escapeHtml(clinicName)}
                </div>

                ${
                  clinicAddress
                    ? `
                      <div class="clinic-header-address">
                        ${escapeHtml(clinicAddress)}
                      </div>
                    `
                    : ""
                }

              </div>

            </header>

            <!-- ========================================================
                 PATIENT
            ========================================================= -->

            <section class="patient-section">

              <span class="section-label">
                ${escapeHtml(t("printPrescription.patientInformation"))}
              </span>

              <div class="patient-grid">

                <div class="patient-field">

                  <span class="field-label">
                    ${escapeHtml(t("printPrescription.patient"))}
                  </span>

                  <div class="field-value">
                    ${escapeHtml(patientName)}
                  </div>

                </div>

                <div class="patient-field">

                  <span class="field-label">
                    ${escapeHtml(t("printPrescription.age"))}
                  </span>

                  <div class="field-value">
                    ${escapeHtml(patientAge || "—")}
                  </div>

                </div>

                <div class="patient-field">

                  <span class="field-label">
                    ${escapeHtml(t("printPrescription.date"))}
                  </span>

                  <div class="field-value">
                    ${escapeHtml(date || "—")}
                  </div>

                </div>

              </div>

            </section>

            <!-- ========================================================
                 DOCUMENT TITLE
            ========================================================= -->

            <div class="document-title">

              <div class="document-title-line"></div>

              <div class="document-title-text">
                ${escapeHtml(t("printPrescription.documentTitle"))}
              </div>

              <div class="document-title-line"></div>

            </div>

            <!-- ========================================================
                 MEDICATIONS
            ========================================================= -->

            <section class="medications">

              ${
                medicationRows ||
                `
                  <div class="empty-medications">
                    ${escapeHtml(t("printPrescription.noMedication"))}
                  </div>
                `
              }

            </section>

            <!-- ========================================================
                 SIGNATURE
            ========================================================= -->

            <section class="signature-section">

              <div class="signature-box">

                <div class="signature-space"></div>

                <div class="signature-label">
                  ${escapeHtml(t("printPrescription.signature"))}
                </div>

                <div class="signature-doctor">

                  ${
                    doctorName
                      ? `
                        ${escapeHtml(doctorPrefix)}
                        ${escapeHtml(` ${doctorName}`)}
                      `
                      : escapeHtml(
                          t("printPrescription.doctor"),
                        )
                  }

                </div>

              </div>

            </section>

            <!-- ========================================================
                 FOOTER
            ========================================================= -->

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
                          ${escapeHtml(t("printPrescription.tel"))}
                        </span>

                        <span class="footer-value">
                          ${escapeHtml(phoneNumbers.join(" / "))}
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
                          ${escapeHtml(t("printPrescription.address"))}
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

        </div>

      </body>

    </html>
  `;
}

function paginatePrescription(printDocument) {
  const firstPage = printDocument.querySelector(".prescription");
  const medications = firstPage?.querySelector(".medications");

  if (!firstPage || !medications) {
    throw new Error("Unable to paginate the prescription for printing.");
  }

  const medicationItems = Array.from(medications.children).filter(
    (item) => item.classList.contains("med-item"),
  );

  if (medicationItems.length < 2) {
    return;
  }

  const measurementMarker = printDocument.createElement("div");
  medications.appendChild(measurementMarker);

  const itemHeights = medicationItems.map((item) => {
    const itemStyle =
      printDocument.defaultView.getComputedStyle(item);
    const marginBottom = Number.parseFloat(itemStyle.marginBottom) || 0;

    return item.getBoundingClientRect().height + marginBottom;
  });

  measurementMarker.remove();
  medicationItems.forEach((item) => item.remove());
  medications.style.minHeight = "0";

  const signature = firstPage.querySelector(".signature-section");
  const footer = firstPage.querySelector(".footer");

  if (!signature || !footer) {
    throw new Error("Unable to paginate the prescription for printing.");
  }

  const signatureStyle =
    printDocument.defaultView.getComputedStyle(signature);
  const signatureMarginTop =
    Number.parseFloat(signatureStyle.marginTop) || 0;
  const footerTop = footer.getBoundingClientRect().top;
  const medicationsTop = medications.getBoundingClientRect().top;
  const signatureHeight = signature.getBoundingClientRect().height;
  const reservedGap = (4 * 96) / 25.4;
  const availableHeight =
    footerTop -
    medicationsTop -
    signatureMarginTop -
    signatureHeight -
    reservedGap;

  if (!Number.isFinite(availableHeight) || availableHeight <= 0) {
    throw new Error("Unable to calculate prescription page space.");
  }

  const medicationPages = [[]];
  let pageHeight = 0;

  medicationItems.forEach((item, index) => {
    const itemHeight = itemHeights[index];
    let currentPage = medicationPages[medicationPages.length - 1];

    if (
      currentPage.length > 0 &&
      pageHeight + itemHeight > availableHeight
    ) {
      medicationPages.push([]);
      pageHeight = 0;
      currentPage = medicationPages[medicationPages.length - 1];
    }

    currentPage.push(item);
    pageHeight += itemHeight;
  });

  const pageTemplate = firstPage.cloneNode(true);
  const parent = firstPage.parentNode;

  medicationPages.forEach((pageItems) => {
    const page = pageTemplate.cloneNode(true);
    const pageMedications = page.querySelector(".medications");

    pageItems.forEach((item) => {
      pageMedications.appendChild(item.cloneNode(true));
    });

    parent.insertBefore(page, firstPage);
  });

  firstPage.remove();
}

export function printPrescription(data) {
  const html = buildPrescriptionHtml(data);
  const t = getTranslation();
  const printFrame = document.createElement("iframe");

  printFrame.setAttribute("title", t("printPrescription.documentTitle"));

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

    throw new Error("Unable to prepare the prescription for printing.");
  }

  const cleanup = () => printFrame.remove();

  printWindow.addEventListener("afterprint", cleanup, { once: true });

  printDocument.open();
  printDocument.write(html);
  printDocument.close();

  printFrame.onload = () => {
    try {
      paginatePrescription(printDocument);
    } catch (error) {
      cleanup();
      throw error;
    }

    printWindow.focus();
    printWindow.print();
  };
}
