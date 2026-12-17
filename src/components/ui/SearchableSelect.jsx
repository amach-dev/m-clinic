import { useId, useState } from "react";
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
}) {
  const [isOpen, setIsOpen] = useState(false);
  const listId = useId();
  const normalizedSearch = String(searchValue ?? "").trim().toLowerCase();
  const selectedOption = options.find(
    (option) => String(option.value) === String(selectedValue),
  );
  const filteredOptions = options
    .filter((option) => {
      const searchableText = [
        option.label ?? "",
        option.specialization,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return searchableText.includes(normalizedSearch);
    })
    .slice(0, maxResults);

  function handleSelect(option) {
    onSelect(option);
    setIsOpen(false);
  }

  return (
    <div className={styles.wrapper}>
      <Input
        label={label}
        placeholder={placeholder}
        value={searchValue || selectedOption?.label || ""}
        maxLength={maxLength}
        onChange={(event) => {
          onSearchChange(event.target.value);
          setIsOpen(true);
        }}
        onFocus={() => setIsOpen(true)}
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
        aria-expanded={isOpen && (!!normalizedSearch || showOptionsOnFocus)}
        aria-controls={listId}
      />

      {isOpen &&
        (normalizedSearch || showOptionsOnFocus) &&
        filteredOptions.length > 0 && (
          <div className={styles.list} id={listId} role="listbox">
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
        )}

      {isOpen &&
        (normalizedSearch || showOptionsOnFocus) &&
        filteredOptions.length === 0 &&
        emptyMessage && (
          <div className={styles.emptyMessage} role="status">
            {emptyMessage}
          </div>
        )}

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
