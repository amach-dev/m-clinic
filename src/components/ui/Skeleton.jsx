import styles from "./Skeleton.module.css";

/**
 * @param {"text"|"heading"|"avatar"|"card"|"circle"|"rect"} [props.variant="text"]
 * @param {number} [props.lines=1]
 * @param {number|string} [props.width]
 * @param {number|string} [props.height]
 * @param {Object} [props.style]
 */
function Skeleton({
  variant = "text",
  lines = 1,
  width,
  height,
  style,
  className = "",
  ...props
}) {
  const inlineStyle = {
    ...style,
    ...(width && { width: typeof width === "number" ? `${width}px` : width }),
    ...(height && { height: typeof height === "number" ? `${height}px` : height }),
  };

  // Multi-line text block
  if (lines > 1) {
    return (
      <div className={className} {...props}>
        {Array.from({ length: lines }).map((_, i) => (
          <div
            key={i}
            className={`${styles.base} ${styles.text}`}
            style={{
              ...inlineStyle,
              // Make the last line shorter for a natural look
              width: inlineStyle.width || (i === lines - 1 ? "40%" : "100%"),
            }}
            aria-hidden="true"
          />
        ))}
      </div>
    );
  }

  const variantClass = variant !== "text" ? styles[variant] : "";

  return (
    <div
      className={`${styles.base} ${variantClass} ${className}`}
      style={inlineStyle}
      aria-hidden="true"
      {...props}
    />
  );
}

export default Skeleton;