import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Input from "./Input";
import styles from "./SearchableSelect.module.css";

export default function SearchableSelect({
  label,
  placeholder,
  options = [],
  searchValue = "",
  selectedValue = "",
  onSearchChange,
  onSelect,
  getOptionDescription,
  disabled = false,
  required = false,
  error,
  maxResults = 8,
  showOptionsOnFocus = false,
  emptyMessage,
  onClear,
  clearLabel,
  maxLength,
  portal = false,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [popupStyle, setPopupStyle] = useState(null);
  const wrapperRef = useRef(null);
  const inputRef = useRef(null);
  const dropdownRef = useRef(null);
  const listId = useId();
  const normalizedSearch = String(searchValue ?? "").trim().toLowerCase();
  const selectedOption = options.find(
    (option) => String(option.value) === String(selectedValue),
  );
  const filteredOptions = options
    .filter((option) => {
      const searchableText = [option.label ?? "", option.specialization]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return searchableText.includes(normalizedSearch);
    })
    .slice(0, maxResults);
  const shouldShowDropdown =
    isOpen && (normalizedSearch || showOptionsOnFocus);

  useEffect(() => {
    if (!isOpen) return undefined;

    function handleOutsidePointer(event) {
      if (
        !wrapperRef.current?.contains(event.target) &&
        !dropdownRef.current?.contains(event.target)
      ) {
        setIsOpen(false);
      }
    }

    function handleEscape(event) {
      if (event.key === "Escape") setIsOpen(false);
    }

    document.addEventListener("mousedown", handleOutsidePointer);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsidePointer);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen]);

  useEffect(() => {
    if (!portal || !shouldShowDropdown) {
      return undefined;
    }

    function updatePopupPosition() {
      const input = inputRef.current;
      if (!input) return;

      const rect = input.getBoundingClientRect();
      const viewportPadding = 8;
      const availableBelow = window.innerHeight - rect.bottom - viewportPadding;
      const availableAbove = rect.top - viewportPadding;
      const openAbove =
        availableBelow < 150 && availableAbove > availableBelow;
      const availableSpace = openAbove ? availableAbove : availableBelow;
      const maxHeight = Math.max(80, Math.min(220, availableSpace - 4));
      const width = Math.min(rect.width, window.innerWidth - viewportPadding * 2);
      const left = Math.max(
        viewportPadding,
        Math.min(rect.left, window.innerWidth - width - viewportPadding),
      );

      setPopupStyle({
        position: "fixed",
        left,
        right: "auto",
        width,
        maxHeight,
        zIndex: "var(--z-popover)",
        marginTop: 0,
        ...(openAbove
          ? { top: "auto", bottom: window.innerHeight - rect.top + 4 }
          : { top: rect.bottom + 4, bottom: "auto" }),
      });
    }

    const initialFrame = window.requestAnimationFrame(updatePopupPosition);
    window.addEventListener("resize", updatePopupPosition);
    window.addEventListener("scroll", updatePopupPosition, true);

    return () => {
      window.cancelAnimationFrame(initialFrame);
      window.removeEventListener("resize", updatePopupPosition);
      window.removeEventListener("scroll", updatePopupPosition, true);
    };
  }, [portal, shouldShowDropdown, filteredOptions.length]);

  function handleSelect(option) {
    onSelect(option);
    setIsOpen(false);
  }

  const dropdown = shouldShowDropdown
    ? filteredOptions.length > 0
      ? (
          <div
            ref={dropdownRef}
            className={styles.list}
            id={listId}
            role="listbox"
            style={portal ? popupStyle : undefined}
          >
            {filteredOptions.map((option) => (
              <button
                key={option.value}
                type="button"
                className={styles.option}
                role="option"
                aria-selected={String(option.value) === String(selectedValue)}
                disabled={option.disabled}
                onClick={() => handleSelect(option)}
              >
                <span>{option.label}</span>
                {getOptionDescription && (
                  <span className={styles.description}>
                    {getOptionDescription(option)}
                  </span>
                )}
              </button>
            ))}
          </div>
        )
      : emptyMessage
        ? (
            <div
              ref={dropdownRef}
              className={styles.emptyMessage}
              role="status"
              style={portal ? popupStyle : undefined}
            >
              {emptyMessage}
            </div>
          )
        : null
    : null;

  return (
    <div ref={wrapperRef} className={styles.wrapper}>
      <Input
        ref={inputRef}
        label={label}
        placeholder={placeholder}
        value={searchValue || selectedOption?.label || ""}
        maxLength={maxLength}
        onChange={(event) => {
          setPopupStyle(null);
          onSearchChange(event.target.value);
          setIsOpen(true);
        }}
        onFocus={() => {
          setPopupStyle(null);
          setIsOpen(true);
        }}
        autoComplete="off"
        disabled={disabled}
        required={required}
        error={error}
        rightAction={
          onClear && selectedValue ? (
            <button
              type="button"
              className={styles.clearButton}
              aria-label={clearLabel}
              title={clearLabel}
              onMouseDown={(event) => event.preventDefault()}
              onClick={onClear}
            >
              <ClearIcon />
            </button>
          ) : undefined
        }
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={!!shouldShowDropdown}
        aria-controls={listId}
      />

      {dropdown &&
        (portal
          ? popupStyle && createPortal(dropdown, document.body)
          : dropdown)}

      {selectedOption && getOptionDescription && (
        <p className={styles.selectedDescription}>
          {getOptionDescription(selectedOption)}
        </p>
      )}
    </div>
  );
}

function ClearIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="m18 6-12 12M6 6l12 12" />
    </svg>
  );
}
