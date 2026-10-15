import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import Button from "../../../components/ui/Button";

import styles from "./ClinicLogoField.module.css";

const MAX_FILE_SIZE = 2 * 1024 * 1024;

const ACCEPTED_TYPES = [
  "image/png",
  "image/jpeg",
  "image/webp",
];

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => resolve(reader.result);
    reader.onerror = () =>
      reject(new Error("Failed to read image"));

    reader.readAsDataURL(file);
  });
}

export default function ClinicLogoField({
  value,
  onChange,
  disabled = false,
}) {
  const { t } = useTranslation("settings");

  const inputRef = useRef(null);
  const [error, setError] = useState(null);

  async function handleFileChange(event) {
    const file = event.target.files?.[0];

    event.target.value = "";

    if (!file) return;

    setError(null);

    if (!ACCEPTED_TYPES.includes(file.type)) {
      setError(t("clinic.logo.errors.invalidType"));
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setError(t("clinic.logo.errors.tooLarge"));
      return;
    }

    try {
      const dataUrl = await fileToDataUrl(file);

      onChange(dataUrl);
    } catch {
      setError(t("clinic.logo.errors.readFailed"));
    }
  }

  function handleRemove() {
    setError(null);
    onChange(null);
  }

  return (
    <div className={styles.field}>
      <div className={styles.labelRow}>
        <div>
          <div className={styles.label}>
            {t("clinic.logo.title")}
          </div>

          <div className={styles.hint}>
            {t("clinic.logo.hint")}
          </div>
        </div>
      </div>

      <div className={styles.content}>
        <div
          className={`${styles.preview} ${
            value
              ? styles.hasImage
              : styles.empty
          }`}
        >
          {value ? (
            <img
              src={value}
              alt={t("clinic.logo.previewAlt")}
              className={styles.image}
            />
          ) : (
            <span
              className={styles.placeholder}
              aria-hidden="true"
            >
              C
            </span>
          )}
        </div>

        <div className={styles.actions}>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={disabled}
            onClick={() =>
              inputRef.current?.click()
            }
          >
            {value
              ? t("clinic.logo.actions.change")
              : t("clinic.logo.actions.upload")}
          </Button>

          {value && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={disabled}
              onClick={handleRemove}
            >
              {t("clinic.logo.actions.remove")}
            </Button>
          )}

          {error && (
            <span
              className={styles.error}
              role="alert"
            >
              {error}
            </span>
          )}
        </div>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED_TYPES.join(",")}
        onChange={handleFileChange}
        disabled={disabled}
        className={styles.fileInput}
      />
    </div>
  );
}