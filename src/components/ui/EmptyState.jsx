import styles from "./EmptyState.module.css";

/**
 * @param {Object} props
 * @param {React.ReactNode} [props.icon]
 * @param {string} [props.title]
 * @param {string} [props.description]
 * @param {React.ReactNode} [props.action]
 */
function EmptyState({
  icon,
  title = "Nothing here",
  description,
  action,
  className = "",
  ...props
}) {
  return (
    <div className={`${styles.wrapper} ${className}`} {...props}>
      {icon && (
        <div className={styles.icon} aria-hidden="true">
          {icon}
        </div>
      )}
      {title && <h3 className={styles.title}>{title}</h3>}
      {description && <p className={styles.description}>{description}</p>}
      {action && <div className={styles.action}>{action}</div>}
    </div>
  );
}

export default EmptyState;