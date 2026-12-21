import { useState, useRef, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import styles from "./Dropdown.module.css";

/**
 * @param {Object} props
 * @param {React.ReactNode} props.trigger - The element that opens the dropdown
 * @param {Array<Object>} props.items - Array of { label, icon?, onClick?, danger?, divider? }
 * @param {"left"|"right"} [props.align="right"] - Which side the menu aligns to
 * @param {number} [props.offset=4] - Gap in pixels between trigger and menu
 */
function Dropdown({
  trigger,
  items,
  align = "right",
  offset = 4,
  className = "",
  disabled = false,
  ...props
}) {
  const [open, setOpen] = useState(false);
  const [menuPosition, setMenuPosition] = useState(null);
  const ref = useRef(null);
  const triggerRef = useRef(null);
  const menuRef = useRef(null);

  const updateMenuPosition = useCallback(() => {
    if (!triggerRef.current) return;

    const triggerRect = triggerRef.current.getBoundingClientRect();
    const menuWidth = menuRef.current?.offsetWidth ?? 224;
    const left =
      align === "right" ? triggerRect.right - menuWidth : triggerRect.left;

    setMenuPosition({
      left,
      top: triggerRect.bottom + offset,
    });
  }, [align, offset]);

  // Close on outside click or Escape key
  useEffect(() => {
    if (!open) return;

    function handleClickOutside(e) {
      const clickedTrigger = ref.current?.contains(e.target);
      const clickedMenu = menuRef.current?.contains(e.target);

      if (!clickedTrigger && !clickedMenu) {
        setOpen(false);
      }
    }

    function handleEscape(e) {
      if (e.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);

    updateMenuPosition();
    window.addEventListener("resize", updateMenuPosition);
    window.addEventListener("scroll", updateMenuPosition, true);

    // Return focus to trigger when closing for accessibility
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
      window.removeEventListener("resize", updateMenuPosition);
      window.removeEventListener("scroll", updateMenuPosition, true);
    };
  }, [open, updateMenuPosition]);

  function handleItemClick(item) {
    item.onClick?.();
    setOpen(false);
  }

  return (
    <div ref={ref} className={`${styles.wrapper} ${className}`} {...props}>
      {/* Trigger */}
      <button
        type="button"
        className={styles.trigger}
        ref={triggerRef}
        onClick={() => {
          if (!disabled) {
            setOpen((prev) => !prev);
          }
        }}
        aria-haspopup="menu"
        aria-expanded={open}
        disabled={disabled}
        aria-disabled={disabled}
      >
        {trigger}
      </button>

      {/* Menu */}
      {open &&
        menuPosition &&
        createPortal(
          <div
            ref={menuRef}
            className={styles.menu}
            role="menu"
            style={menuPosition}
          >
            {items.map((item, i) => {
              if (item.divider) {
                return (
                  <div
                    key={`div-${i}`}
                    className={styles.divider}
                    role="separator"
                  />
                );
              }

              return (
                <button
                  key={`item-${i}`}
                  role="menuitem"
                  className={`${styles.item} ${item.danger ? styles.itemDanger : ""}`}
                  onClick={() => handleItemClick(item)}
                  tabIndex={0}
                >
                  {item.icon && (
                    <span className={styles.itemIcon}>{item.icon}</span>
                  )}
                  <span className={styles.itemLabel}>{item.label}</span>
                </button>
              );
            })}
          </div>,
          document.body,
        )}
    </div>
  );
}

export default Dropdown;
