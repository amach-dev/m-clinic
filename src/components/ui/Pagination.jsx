import { useMemo } from "react";
import styles from "./Pagination.module.css";

/**
 * @param {Object} props
 * @param {number} props.page - Current page (1-based)
 * @param {number} props.totalPages
 * @param {Function} props.onChange
 * @param {boolean} [props.showInfo=true]
 */
function Pagination({
  page,
  totalPages,
  onChange,
  showInfo = true,
  className = "",
  ariaLabel = "Pagination",
  previousLabel = "Go to previous page",
  nextLabel = "Go to next page",
  getPageLabel = (currentPage) => `Go to page ${currentPage}`,
}) {
  const pages = useMemo(() => {
    const items = [];
    const maxVisible = 5;

    if (totalPages <= maxVisible + 2) {
      for (let i = 1; i <= totalPages; i++) items.push(i);
      return items;
    }

    items.push(1);

    let start = Math.max(2, page - 1);
    let end = Math.min(totalPages - 1, page + 1);

    if (page <= 3) {
      end = 4;
    } else if (page >= totalPages - 2) {
      start = totalPages - 3;
    }

    if (start > 2) items.push("...");
    for (let i = start; i <= end; i++) items.push(i);
    if (end < totalPages - 1) items.push("...");

    items.push(totalPages);
    return items;
  }, [page, totalPages]);

  if (totalPages <= 1) return null;

  return (
    <div className={`${styles.wrapper} ${className}`}>
      <nav className={styles.nav} aria-label={ariaLabel}>
        <button
          className={styles.btn}
          disabled={page <= 1}
          onClick={() => onChange(page - 1)}
          aria-label={previousLabel}
        >
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
            <path d="M10 12L6 8L10 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>

        <div className={styles.pages}>
          {pages.map((p, i) =>
            p === "..." ? (
              <span key={`dots-${i}`} className={styles.dots} aria-hidden="true">
                …
              </span>
            ) : (
              <button
                key={p}
                className={`${styles.btn} ${styles.pageBtn} ${p === page ? styles.active : ""}`}
                onClick={() => onChange(p)}
                aria-label={getPageLabel(p)}
                aria-current={p === page ? "page" : undefined}
              >
                {p}
              </button>
            )
          )}
        </div>

        <button
          className={styles.btn}
          disabled={page >= totalPages}
          onClick={() => onChange(page + 1)}
          aria-label={nextLabel}
        >
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
            <path d="M6 4L10 8L6 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </nav>

      {showInfo && (
        <span className={styles.info}>
          Page {page} of {totalPages}
        </span>
      )}
    </div>
  );
}

export default Pagination;