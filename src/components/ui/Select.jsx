import { forwardRef, useId } from "react";
import styles from "./Select.module.css";

const Select = forwardRef(function Select(
  {
    label,
    hint,
    error,
    options = [],
    placeholder,
    required = false,
    fullWidth = true,
    className = "",
    id: externalId,
    ...props
  },
  ref
) {
  const generatedId = useId();
  const id = externalId || generatedId;
  const hasError = !!error;
  const isPlaceholderSelected = !props.value && !props.defaultValue;

  const fieldClass = [
    styles.field,
    hasError && styles.hasError,
    isPlaceholderSelected && placeholder && styles.placeholder,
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
        <select
          ref={ref}
          id={id}
          className={fieldClass}
          aria-invalid={hasError || undefined}
          aria-describedby={describedBy}
          {...props}
        >
          {placeholder && (
            <option value="" disabled hidden>
              {placeholder}
            </option>
          )}
          {options.map((opt) => {
            const value = typeof opt === "object" ? opt.value : opt;
            const optLabel = typeof opt === "object" ? opt.label : opt;
            const disabled = typeof opt === "object" ? opt.disabled : false;
            const optGroup = typeof opt === "object" ? opt.group : undefined;

            if (optGroup) {
              return (
                <optgroup key={optGroup} label={optGroup}>
                  <option value={value} disabled={disabled}>
                    {optLabel}
                  </option>
                </optgroup>
              );
            }

            return (
              <option key={value} value={value} disabled={disabled}>
                {optLabel}
              </option>
            );
          })}
        </select>

        <span className={styles.chevron} aria-hidden="true">
          <svg
            width="12"
            height="12"
            viewBox="0 0 12 12"
            fill="none"
          >
            <path
              d="M3 4.5L6 7.5L9 4.5"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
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

export default Select;