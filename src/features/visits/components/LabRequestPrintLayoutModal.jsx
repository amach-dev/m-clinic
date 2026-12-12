import { useState } from "react";
import { useTranslation } from "react-i18next";

import Button from "../../../components/ui/Button";
import Modal from "../../../components/ui/Modal";

import styles from "./LabRequestPrintLayoutModal.module.css";

export default function LabRequestPrintLayoutModal({
  open,
  onClose,
  labOrders,
  onPrint,
}) {
  const { t } = useTranslation("appointments");
  const [layout, setLayout] = useState("all");
  const [pageCount, setPageCount] = useState(1);
  const [pageAssignments, setPageAssignments] = useState(() =>
    labOrders.map(() => 0),
  );

  const handlePrint = () => {
    let labPages;

    if (layout === "onePerPage") {
      labPages = labOrders.map((lab) => [lab]);
    } else if (layout === "manual") {
      labPages = Array.from({ length: pageCount }, () => []);
      pageAssignments.forEach((pageIndex, testIndex) => {
        labPages[pageIndex].push(labOrders[testIndex]);
      });
      labPages = labPages.filter((page) => page.length > 0);
    } else {
      labPages = [labOrders];
    }

    onPrint(labPages);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={t("visit.create.print.layout.title")}
      size="md"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            {t("visit.create.print.layout.cancel")}
          </Button>
          <Button variant="primary" onClick={handlePrint}>
            {t("visit.create.print.layout.print")}
          </Button>
        </>
      }
    >
      <div className={styles.options}>
        <p>{t("visit.create.print.layout.description")}</p>
        <label className={styles.field}>
          <span>{t("visit.create.print.layout.mode")}</span>
          <select
            value={layout}
            onChange={(event) => setLayout(event.target.value)}
          >
            <option value="all">
              {t("visit.create.print.layout.allOnOnePage")}
            </option>
            <option value="onePerPage">
              {t("visit.create.print.layout.onePerPage")}
            </option>
            <option value="manual">
              {t("visit.create.print.layout.choosePages")}
            </option>
          </select>
        </label>

        {layout === "manual" && (
          <div className={styles.manualLayout}>
            <div className={styles.pageControls}>
              <span>
                {t("visit.create.print.layout.pageCount", {
                  count: pageCount,
                })}
              </span>
              <div>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={pageCount >= labOrders.length}
                  onClick={() => setPageCount((count) => count + 1)}
                >
                  {t("visit.create.print.layout.addPage")}
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={pageCount === 1}
                  onClick={() => {
                    setPageAssignments((assignments) =>
                      assignments.map((page) =>
                        Math.min(page, pageCount - 2),
                      ),
                    );
                    setPageCount((count) => count - 1);
                  }}
                >
                  {t("visit.create.print.layout.removePage")}
                </Button>
              </div>
            </div>

            <div className={styles.testList}>
              {labOrders.map((lab, index) => (
                <label
                  className={styles.testRow}
                  key={lab.id ?? `${lab.testName}-${index}`}
                >
                  <span className={styles.testNumber}>
                    {index + 1}
                  </span>
                  <span className={styles.testName}>
                    {lab.testName}
                  </span>
                  <select
                    aria-label={t(
                      "visit.create.print.layout.assignTest",
                      { test: lab.testName },
                    )}
                    value={pageAssignments[index]}
                    onChange={(event) => {
                      const pageIndex = Number(event.target.value);
                      setPageAssignments((assignments) =>
                        assignments.map((page, testIndex) =>
                          testIndex === index ? pageIndex : page,
                        ),
                      );
                    }}
                  >
                    {Array.from({ length: pageCount }, (_, pageIndex) => (
                      <option key={pageIndex} value={pageIndex}>
                        {t("visit.create.print.layout.page", {
                          number: pageIndex + 1,
                        })}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
