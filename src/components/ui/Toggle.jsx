
import { forwardRef, useId } from "react";
import styles from "./Toggle.module.css";

/**
 * Accessible toggle switch.
 * @param {Object} props
 * @param {boolean} [props.checked=false]
 * @param {Function} [props.onChange]
 * @param {string} [props.label]
 * @param {boolean} [props.disabled=false]
 * @param {string} [props.size="md"] - "sm" | "md"
 */
const Toggle = forwardRef(function Toggle(
  {
    checked = false,
    onChange,
    label,
    disabled = false,
    size = "md",
    className = "",
    id: externalId,
    ...props
  },
  ref
) {
  const generatedId = useId();
  const id = externalId || generatedId;

  const cls = [
    styles.track,
    size !== "md" && styles[size],
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={styles.wrapper}>
      <button
        ref={ref}
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={disabled}
        className={cls}
        data-checked={checked || undefined}
        onClick={() => !disabled && onChange?.(!checked)}
        {...props}
      >
        <span className={styles.thumb} />
      </button>
      
      {label && (
        <label
          htmlFor={id}
          className={`${styles.label} ${disabled ? styles.labelDisabled : ""}`}
        >
          {label}
        </label>
      )}
    </div>
  );
});

export default Toggle;