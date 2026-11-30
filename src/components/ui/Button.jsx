import { forwardRef } from "react";
import styles from "./Button.module.css";

const Button = forwardRef(function Button(
  {
    variant = "secondary",
    size = "md",
    iconOnly = false,
    loading = false,
    disabled = false,
    fullWidth = false,
    leftIcon,
    rightIcon,
    type = "button",
    children,
    className = "",
    ...props
  },
  ref
) {
  const cls = [
    styles.button,
    styles[variant],
    size !== "md" && styles[size],
    iconOnly && (size === "sm" ? styles.iconOnlySm : styles.iconOnly),
    fullWidth && styles.fullWidth,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      className={cls}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading ? (
        <svg
          className={styles.spinner}
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <circle
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray="31.4 31.4"
            strokeDashoffset="10"
          />
        </svg>
      ) : (
        leftIcon && <span className={styles.icon}>{leftIcon}</span>
      )}

      {!iconOnly && <span className={styles.label}>{children}</span>}

      {!loading && rightIcon && (
        <span className={styles.icon}>{rightIcon}</span>
      )}
    </button>
  );
});

export default Button;