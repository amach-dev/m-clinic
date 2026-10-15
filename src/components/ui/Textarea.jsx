import { forwardRef, useId } from "react";
import styles from "./Textarea.module.css";

const Textarea = forwardRef(function Textarea(
  {
    label,
    hint,
    error,
    required = false,
    fullWidth = true,
    rows = 4,
    maxLength,
    className = "",
    id: externalId,
    value,
    ...props
  },
  ref
) {
  const generatedId = useId();
  const id = externalId || generatedId;
  const hasError = !!error;
  const charCount = typeof value === "string" ? value.length : undefined;

  const fieldClass = [
    styles.field,
    hasError && styles.hasError,
    !fullWidth && styles.inline,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const describedBy = hasError
    ? `${id}-error`
    : hint
      ? `${id}-hint`
      : undefined;

  return (
    <div className={fullWidth ? styles.wrapper : `${styles.wrapper} ${styles.inlineWrapper}`}>
      {label && (
        <label
          htmlFor={id}
          className={`${styles.label}${required ? ` ${styles.required}` : ""}`}
        >
          {label}
        </label>
      )}

      <div className={styles.fieldWrapper}>
        <textarea
          ref={ref}
          id={id}
          className={fieldClass}
          rows={rows}
          maxLength={maxLength}
          aria-invalid={hasError || undefined}
          aria-describedby={describedBy}
          value={value}
          {...props}
        />
        {maxLength && (
          <span className={styles.counter}>
            {charCount ?? 0}/{maxLength}
          </span>
        )}
      </div>

      {hint && !hasError && (
        <span id={`${id}-hint`} className={styles.hint}>
          {hint}
        </span>
      )}

      {hasError && (
        <span id={`${id}-error`} className={styles.error} role="alert">
          {error}
        </span>
      )}
    </div>
  );
});

export default Textarea;