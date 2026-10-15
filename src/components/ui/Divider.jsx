import styles from "./Divider.module.css";

/**
 * @param {"sm"|"md"|"lg"} [size="md"]
 * @param {string} [label] - Optional text to show in the middle (e.g. "OR")
 */
function Divider({ size = "md", label, className = "", ...props }) {
  if (label) {
    return (
      <div 
        className={`${styles.labeledWrapper} ${styles[`gap-${size}`]} ${className}`} 
        role="separator"
        {...props}
      >
        <span className={styles.line} />
        <span className={styles.label}>{label}</span>
        <span className={styles.line} />
      </div>
    );
  }

  return (
    <hr 
      className={`${styles.base} ${styles[size]} ${className}`} 
      {...props} 
    />
  );
}

export default Divider;