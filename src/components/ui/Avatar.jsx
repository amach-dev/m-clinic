import { useState, useId } from "react";
import styles from "./Avatar.module.css";

const STATUS_COLORS = {
  online: "var(--success)",
  away: "var(--warning)",
  busy: "var(--danger)",
  offline: "var(--gray-400)",
};

/**
 * @param {Object} props
 * @param {string} [props.src]
 * @param {string} [props.alt]
 * @param {string} [props.fallback] - Initials or letter when no image
 * @param {"sm"|"md"|"lg"|"xl"} [props.size="md"]
 * @param {"online"|"away"|"busy"|"offline"} [props.status]
 */
function Avatar({
  src,
  alt = "",
  fallback = "?",
  size = "md",
  status,
  className = "",
  ...props
}) {
  const [imgError, setImgError] = useState(false);
  const generatedId = useId();
  const statusId = `avatar-status-${generatedId}`;

  const sizeClass = size !== "md" ? styles[size] : "";
  const showImg = src && !imgError;

  // Status dot sizing based on avatar size
  const dotSize = { sm: 8, md: 10, lg: 12, xl: 14 };
  const currentDotSize = dotSize[size] || dotSize.md;

  return (
    <div className={`${styles.wrapper} ${className}`} {...props}>
      {showImg ? (
        <img
          src={src}
          alt={alt}
          className={`${styles.avatar} ${sizeClass}`}
          onError={() => setImgError(true)}
        />
      ) : (
        <span
          className={`${styles.avatar} ${sizeClass} ${styles.fallback}`}
          aria-label={alt || fallback}
        >
          {fallback}
        </span>
      )}

      {status && (
        <span
          id={statusId}
          className={styles.status}
          style={{
            width: currentDotSize,
            height: currentDotSize,
            backgroundColor: STATUS_COLORS[status] || STATUS_COLORS.offline,
            borderColor: "var(--surface-raised)",
          }}
          aria-hidden="true"
        />
      )}
      
      {/* Visually hidden label for screen readers */}
      {status && (
        <span className="sr-only">{status}</span>
      )}
    </div>
  );
}

export default Avatar;