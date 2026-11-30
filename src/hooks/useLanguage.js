import { useCallback, useState } from "react";

import {
  LANGUAGES,
  DEFAULT_LANGUAGE,
} from "../i18n/languages";

const LANGUAGE_STORAGE_KEY = "clinic_language";

function normalizeLanguage(value) {
  return Object.values(LANGUAGES).includes(value)
    ? value
    : DEFAULT_LANGUAGE;
}

function getStoredLanguage() {
  try {
    const storedLanguage = localStorage.getItem(
      LANGUAGE_STORAGE_KEY
    );

    return normalizeLanguage(storedLanguage);
  } catch (error) {
    console.error("Failed to load language preference:", error);
    return DEFAULT_LANGUAGE;
  }
}

export default function useLanguage() {
  const [language, setLanguageState] = useState(
    getStoredLanguage
  );

  const [error, setError] = useState(null);

  const setLanguage = useCallback(async (newLanguage) => {
    const normalizedLanguage = normalizeLanguage(newLanguage);

    try {
      localStorage.setItem(
        LANGUAGE_STORAGE_KEY,
        normalizedLanguage
      );

      setLanguageState(normalizedLanguage);
      setError(null);
    } catch (err) {
      console.error("Failed to save language preference:", err);

      setError("Failed to save language preference");
      throw err;
    }
  }, []);

  return {
    language,
    setLanguage,
    loading: false,
    error,
  };
}