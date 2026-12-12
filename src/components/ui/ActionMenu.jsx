import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import styles from "./ActionMenu.module.css";

export default function ActionMenu({
  trigger,
  items,
  className = "",
  ariaLabel = "Actions",
}) {
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState(null);
  const wrapperRef = useRef(null);
  const triggerRef = useRef(null);
  const menuRef = useRef(null);

  function updatePosition() {
    if (!triggerRef.current) return;

    const triggerRect = triggerRef.current.getBoundingClientRect();
    const menuWidth = menuRef.current?.offsetWidth ?? 224;
    const menuHeight = menuRef.current?.offsetHeight ?? 280;
    const padding = 8;
    const left = Math.max(
      padding,
      Math.min(
        triggerRect.right - menuWidth,
        window.innerWidth - menuWidth - padding,
      ),
    );
    let top = triggerRect.bottom + 4;

    if (
      top + menuHeight > window.innerHeight - padding &&
      triggerRect.top - menuHeight - 4 >= padding
    ) {
      top = triggerRect.top - menuHeight - 4;
    }

    top = Math.max(
      padding,
      Math.min(top, window.innerHeight - menuHeight - padding),
    );

    setPosition({ left, top });
  }

  useEffect(() => {
    if (!open) return undefined;

    updatePosition();
    const measureFrame = window.requestAnimationFrame(updatePosition);

    function handleOutsideClick(event) {
      if (
        !wrapperRef.current?.contains(event.target) &&
        !menuRef.current?.contains(event.target)
      ) {
        setOpen(false);
      }
    }

    function handleEscape(event) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);

    return () => {
      window.cancelAnimationFrame(measureFrame);
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [open]);

  function toggleMenu() {
    if (!open) setPosition(null);
    setOpen((current) => !current);
  }

  function handleItemClick(item) {
    item.onClick?.();
    setOpen(false);
  }

  return (
    <div
      ref={wrapperRef}
      className={`${styles.wrapper} ${className}`}
      onClick={(event) => event.stopPropagation()}
    >
      <button
        ref={triggerRef}
        type="button"
        className={styles.trigger}
        aria-label={ariaLabel}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={toggleMenu}
      >
        {trigger}
      </button>

      {open &&
        position &&
        createPortal(
          <div
            ref={menuRef}
            role="menu"
            className={styles.menu}
            style={{ left: position.left, top: position.top }}
          >
            {items.map((item, index) =>
              item.divider ? (
                <div
                  key={`divider-${index}`}
                  className={styles.divider}
                  role="separator"
                />
              ) : (
                <button
                  key={`item-${index}`}
                  type="button"
                  role="menuitem"
                  className={`${styles.item} ${
                    item.danger ? styles.itemDanger : ""
                  }`}
                  onClick={() => handleItemClick(item)}
                >
                  {item.icon && (
                    <span className={styles.icon}>{item.icon}</span>
                  )}
                  <span>{item.label}</span>
                </button>
              ),
            )}
          </div>,
          document.body,
        )}
    </div>
  );
}
