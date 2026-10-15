import { useState, useMemo, useRef } from "react";
import styles from "./Table.module.css";

/**
 * @param {Object} props
 * @param {Array<{key:string, label:string, sortable?:boolean, align?:string, render?:Function}>} props.columns
 * @param {Array<Object>} props.data
 * @param {string} [props.keyField="id"]
 * @param {Function} [props.onRowClick]
 * @param {Function} [props.rowClassName]
 * @param {boolean} [props.selectable=false]
 * @param {Set<string>} [props.selectedKeys]
 * @param {Function} [props.onSelectionChange]
 * @param {boolean} [props.loading=false]
 * @param {number} [props.loadingRows=5]
 * @param {string} [props.emptyMessage]
 */
function Table({
  columns,
  data,
  keyField = "id",
  onRowClick,
  rowClassName,
  selectable = false,
  selectedKeys = new Set(),
  onSelectionChange,
  loading = false,
  loadingRows = 5,
  emptyMessage = "No data to display",
  className = "",
}) {
  const [sortKey, setSortKey] = useState(null);
  const [sortDir, setSortDir] = useState("asc");
  const selectAllRef = useRef(null);

  const sortedData = useMemo(() => {
    if (!sortKey) return data;
    return [...data].sort((a, b) => {
      const aVal = a[sortKey];
      const bVal = b[sortKey];
      if (aVal == null) return 1;
      if (bVal == null) return -1;

      let cmp = 0;
      if (typeof aVal === "number" && typeof bVal === "number") {
        cmp = aVal - bVal;
      } else {
        cmp = String(aVal).localeCompare(String(bVal));
      }
      return sortDir === "asc" ? cmp : -cmp;
    });
  }, [data, sortKey, sortDir]);

  const handleSort = (col) => {
    if (col.key === sortKey) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(col.key);
      setSortDir("asc");
    }
  };

  const handleSelectAll = (e) => {
    if (!onSelectionChange) return;
    const keys = data.map((row) => String(row[keyField]));
    if (e.target.checked) {
      onSelectionChange(new Set([...selectedKeys, ...keys]));
    } else {
      onSelectionChange(new Set());
    }
  };

  const handleSelectRow = (key) => {
    if (!onSelectionChange) return;
    const next = new Set(selectedKeys);
    if (next.has(key)) {
      next.delete(key);
    } else {
      next.add(key);
    }
    onSelectionChange(next);
  };

  // Indeterminate state calculation
  const allSelected = selectable && data.length > 0 && data.every((row) => selectedKeys.has(String(row[keyField])));
  const someSelected = selectable && data.some((row) => selectedKeys.has(String(row[keyField]))) && !allSelected;

  if (selectAllRef.current) {
    selectAllRef.current.indeterminate = someSelected;
  }

  return (
    <div className={`${styles.wrapper} ${className}`}>
      <table className={styles.table}>
        <thead>
          <tr>
            {selectable && (
              <th className={styles.thCheck}>
                <input
                  ref={selectAllRef}
                  type="checkbox"
                  className={styles.checkbox}
                  checked={allSelected}
                  onChange={handleSelectAll}
                  aria-label="Select all rows"
                />
              </th>
            )}
            {columns.map((col) => (
              <th
                key={col.key}
                className={`${styles.th} ${col.sortable ? styles.sortable : ""}`}
                style={{
                  ...(col.width ? { width: col.width } : {}),
                  ...(col.align ? { textAlign: col.align } : {}),
                }}
                onClick={col.sortable ? () => handleSort(col) : undefined}
                aria-sort={
                  sortKey === col.key
                    ? sortDir === "asc" ? "ascending" : "descending"
                    : undefined
                }
              >
                <span className={styles.thContent}>
                  {col.label}
                  {col.sortable && (
                    <span className={styles.sortIcons}>
                      <svg
                        width="8"
                        height="5"
                        viewBox="0 0 8 5"
                        fill="none"
                        className={sortKey === col.key && sortDir === "asc" ? styles.activeSort : ""}
                      >
                        <path d="M1 4L4 1L7 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      <svg
                        width="8"
                        height="5"
                        viewBox="0 0 8 5"
                        fill="none"
                        className={sortKey === col.key && sortDir === "desc" ? styles.activeSort : ""}
                      >
                        <path d="M1 1L4 4L7 1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </span>
                  )}
                </span>
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {loading
            ? Array.from({ length: loadingRows }).map((_, i) => (
                <tr key={`skel-${i}`} className={styles.tr}>
                  {selectable && (
                    <td className={styles.tdCheck}>
                      <div className={styles.skeletonBox} style={{ width: 16, height: 16, borderRadius: 'var(--radius-sm)' }} />
                    </td>
                  )}
                  {columns.map((col) => (
                    <td 
                      key={col.key}
                      style={{
                        ...(col.width ? { width: col.width } : {}),
                        ...(col.align ? { textAlign: col.align } : {}),
                      }}
                      className={styles.td}
                    >
                      <div className={styles.skeletonLine} />
                    </td>
                  ))}
                </tr>
              ))
            : sortedData.length === 0
              ? (
                  <tr>
                    <td
                      colSpan={columns.length + (selectable ? 1 : 0)}
                      className={styles.empty}
                    >
                      {emptyMessage}
                    </td>
                  </tr>
                )
              : sortedData.map((row) => {
                  const key = String(row[keyField]);
                  const isSelected = selectedKeys.has(key);
                  return (
                    <tr
                      key={key}
                      className={[
                        styles.tr,
                        onRowClick && styles.clickable,
                        isSelected && styles.selected,
                        rowClassName?.(row),
                      ]
                        .filter(Boolean)
                        .join(" ")}
                      onClick={onRowClick ? () => onRowClick(row) : undefined}
                    >
                      {selectable && (
                        <td className={styles.tdCheck} onClick={(e) => e.stopPropagation()}>
                          <input
                            type="checkbox"
                            className={styles.checkbox}
                            checked={isSelected}
                            onChange={() => handleSelectRow(key)}
                            aria-label={`Select row ${key}`}
                          />
                        </td>
                      )}
                      {columns.map((col) => (
                        <td 
                          key={col.key} 
                          className={styles.td}
                          style={{
                            ...(col.width ? { width: col.width } : {}),
                            ...(col.align ? { textAlign: col.align } : {}),
                          }}
                        >
                          {col.render ? col.render(row[col.key], row) : row[col.key]}
                        </td>
                      ))}
                    </tr>
                  );
                })}
        </tbody>
      </table>
    </div>
  );
}

export default Table;