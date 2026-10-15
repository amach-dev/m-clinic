import styles from "./Badge.module.css";

const DOT_VARIANTS = new Set([
  "scheduled",
  "confirmed",
  "waiting",
  "inProgress",
  "completed",
  "cancelled",
  "noShow",
]);

/**
 * @param {"default"|"primary"|"success"|"warning"|"danger"|"info"|
 *  "scheduled"|"confirmed"|"waiting"|"inProgress"|"completed"|"cancelled"|"noShow"} variant
 * @param {boolean} dot
 * @param {boolean} outlined
 * @param {"sm"|"md"} size
 */
function Badge({
  variant = "default",
  dot = false,
  outlined = false,
  size = "md",
  children,
  className = "",
  ...props
}) {
  const showDot = dot || DOT_VARIANTS.has(variant);

  const cls = [
    styles.badge,
    styles[variant],
    size !== "md" && styles[size],
    outlined && styles.outlined,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <span className={cls} {...props}>
      {showDot && <span className={styles.dot} aria-hidden="true" />}
      {children}
    </span>
  );
}

export default Badge;