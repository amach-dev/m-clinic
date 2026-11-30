import { useEffect, useRef, useCallback } from "react";
import styles from "./Modal.module.css";

/**
 * @param {Object} props
 * @param {boolean} props.open
 * @param {Function} props.onClose
 * @param {"sm"|"md"|"lg"|"xl"} [props.size="md"]
 * @param {string} [props.title]
 * @param {React.ReactNode} [props.footer]
 * @param {boolean} [props.closeOnOverlay=true]
 * @param {boolean} [props.closeOnEscape=true]
 * @param {boolean} [props.hideCloseButton=false]
 */
function Modal({
  open,
  onClose,
  size = "md",
  title,
  footer,
  children,
  closeOnOverlay = true,
  closeOnEscape = true,
  hideCloseButton = false,
  className = "",
}) {
  const overlayRef = useRef(null);
  const previousFocusRef = useRef(null);

  const sizeClass = size !== "md" ? styles[size] : "";

  // Save focus on open, restore on close
  useEffect(() => {
    if (open) {
      previousFocusRef.current = document.activeElement;
    } else if (previousFocusRef.current) {
      previousFocusRef.current.focus();
    }
  }, [open]);

  // Lock body scroll when open
  useEffect(() => {
    if (open) {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = originalOverflow;
      };
    }
  }, [open]);

  // Handle Escape key
  useEffect(() => {
    if (!open || !closeOnEscape) return;

    function handleKeyDown(e) {
      if (e.key === "Escape") {
        onClose();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, closeOnEscape, onClose]);

  // Handle overlay click
  const handleOverlayClick = useCallback(
    (e) => {
      if (closeOnOverlay && e.target === overlayRef.current) {
        onClose();
      }
    },
    [closeOnOverlay, onClose]
  );

  if (!open) return null;

  return (
    <div
      ref={overlayRef}
      className={styles.overlay}
      onClick={handleOverlayClick}
      aria-modal="true"
      role="dialog"
      aria-label={title}
    >
      <div className={`${styles.panel} ${sizeClass} ${className}`}>
        {/* Header */}
        {(title || !hideCloseButton) && (
          <div className={styles.header}>
            {title && <h2 className={styles.title}>{title}</h2>}
            {!hideCloseButton && (
              <button
                className={styles.closeBtn}
                onClick={onClose}
                aria-label="Close dialog"
                type="button"
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path
                    d="M12 4L4 12M4 4l8 8"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            )}
          </div>
        )}

        {/* Body */}
        <div className={styles.body}>{children}</div>

        {/* Footer */}
        {footer && <div className={styles.footer}>{footer}</div>}
      </div>
    </div>
  );
}

export default Modal;