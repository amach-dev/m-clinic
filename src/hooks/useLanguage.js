import { useCallback, useEffect, useState } from "react";

import { LANGUAGES, DEFAULT_LANGUAGE } from "../i18n/languages";
import { SETTINGS_KEYS } from "../constants/settingsKeys";
import { settingsService } from "../services/settingsService";

function normalizeLanguage(value) {
  return Object.values(LANGUAGES).includes(value) ? value : DEFAULT_LANGUAGE;
}

export default function useLanguage() {
  const [language, setLanguageState] = useState(DEFAULT_LANGUAGE);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;

    async function loadLanguage() {
      try {
        setLoading(true);
        setError(null);

        const storedLanguage = await settingsService.get(
          SETTINGS_KEYS.LANGUAGE,
        );

        if (!mounted) {
          return;
        }

        setLanguageState(normalizeLanguage(storedLanguage));
      } catch (err) {
        console.error("Failed to load language setting:", err);

        if (!mounted) {
          return;
        }

        setLanguageState(DEFAULT_LANGUAGE);
        setError("Failed to load language setting");
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    loadLanguage();

    return () => {
      mounted = false;
    };
  }, []);

  const setLanguage = useCallback(async (newLanguage) => {
    const normalizedLanguage = normalizeLanguage(newLanguage);

    try {
      setError(null);

      await settingsService.set(SETTINGS_KEYS.LANGUAGE, normalizedLanguage);

      setLanguageState(normalizedLanguage);
    } catch (err) {
      console.error("Failed to save language setting:", err);
      setError("Failed to save language setting");
      throw err;
    }
  }, []);

  return {
    language,
    setLanguage,
    loading,
    error,
  };
}
