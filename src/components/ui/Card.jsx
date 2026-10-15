import styles from "./Card.module.css";

/* ── Base Card ── */

function Card({ children, className = "", padding, ...props }) {
  const cls = [
    styles.card,
    padding && styles[`pad${padding}`],
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={cls} {...props}>
      {children}
    </div>
  );
}

/* ── Card Header ── */

function CardHeader({ children, className = "", ...props }) {
  return (
    <div className={`${styles.header} ${className}`} {...props}>
      {children}
    </div>
  );
}

/* ── Card Title ── */

function CardTitle({ children, className = "", as: Tag = "h3", ...props }) {
  return (
    <Tag className={`${styles.title} ${className}`} {...props}>
      {children}
    </Tag>
  );
}

/* ── Card Body ── */

function CardBody({ children, className = "", ...props }) {
  return (
    <div className={`${styles.body} ${className}`} {...props}>
      {children}
    </div>
  );
}

/* ── Card Footer ── */

function CardFooter({ children, className = "", ...props }) {
  return (
    <div className={`${styles.footer} ${className}`} {...props}>
      {children}
    </div>
  );
}

/* ── Stat Card (Dashboard) ── */

function StatCard({
  label,
  value,
  changeDirection,
  changeValue,
  changeFormat = "text",
  icon,
  className = "",
  ...props
}) {
  const formatChangeValue = () => {
    if (changeDirection === "new") {
      return "New";
    }

    if (changeValue === null || changeValue === undefined) {
      return "";
    }

    if (changeFormat === "percent") {
      return `${Math.abs(changeValue)}%`;
    }

    return changeValue;
  };

  const changeClassMap = {
    up: styles.changeUp,
    down: styles.changeDown,
    stable: styles.changeStable,
    new: styles.changeNew,
  };

  const changeClass =
    changeClassMap[changeDirection] || styles.changeStable;

  const displayChange = formatChangeValue();

  return (
    <div className={`${styles.statCard} ${className}`} {...props}>
      <div className={styles.statTop}>
        {icon && (
          <span
            className={styles.statIcon}
            aria-hidden="true"
          >
            {icon}
          </span>
        )}

        {changeDirection && (
          <span
            className={`${styles.statChange} ${changeClass}`}
          >
            {displayChange}
          </span>
        )}
      </div>

      <div className={styles.statLabel}>
        {label}
      </div>

      <div className={styles.statValue}>
        {value}
      </div>
    </div>
  );
}

/* ── Compose ── */

Card.Header = CardHeader;
Card.Title = CardTitle;
Card.Body = CardBody;
Card.Footer = CardFooter;
Card.Stat = StatCard;

export default Card;