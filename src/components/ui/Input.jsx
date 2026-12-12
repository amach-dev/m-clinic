import { forwardRef, useState, useId } from "react";
import styles from "./Input.module.css";

const Input = forwardRef(function Input(
  {
    label,
    hint,
    error,
    leftIcon,
    rightAction,
    size = "md",
    fullWidth = true,
    required = false,
    className = "",
    id: externalId,
    ...props
  },
  ref
) {
  const generatedId = useId();
  const id = externalId || generatedId;
  const hasError = !!error;
  const hasWrapper = leftIcon || rightAction;
  const inputWrapperClass = [
    styles.inputWrapper,
    leftIcon && styles.hasLeftIcon,
    rightAction && styles.hasRightAction,
  ]
    .filter(Boolean)
    .join(" ");

  const fieldClass = [
    styles.field,
    size !== "md" && styles[size],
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

  const input = (
    <input
      ref={ref}
      id={id}
      className={fieldClass}
      aria-invalid={hasError || undefined}
      aria-describedby={describedBy}
      {...props}
    />
  );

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

      {hasWrapper ? (
        <div className={inputWrapperClass}>
          {leftIcon && (
            <span className={styles.leftIcon} aria-hidden="true">
              {leftIcon}
            </span>
          )}
          {input}
          {rightAction && (
            <span className={styles.rightAction}>{rightAction}</span>
          )}
        </div>
      ) : (
        input
      )}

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

export default Input;