import { createContext, useContext, useEffect } from "react";
import i18n from "../i18n/i18n";

import useLanguage from "../hooks/useLanguage";
import {
  DEFAULT_LANGUAGE,
  LANGUAGES,
} from "../i18n/languages";

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const {
    language,
    setLanguage,
    loading,
    error,
  } = useLanguage();

  useEffect(() => {
    if (loading) {
      return;
    }

    if (i18n.language !== language) {
      i18n.changeLanguage(language);
    }

    document.documentElement.lang = language;

    // Both supported languages are LTR for now.
    document.documentElement.dir = "ltr";
  }, [language, loading]);

  const changeLanguage = async (newLanguage) => {
    if (!Object.values(LANGUAGES).includes(newLanguage)) {
      return;
    }

    await setLanguage(newLanguage);
    await i18n.changeLanguage(newLanguage);
  };

  const isEnglish = language === LANGUAGES.ENGLISH;
  const isFrench = language === LANGUAGES.FRENCH;

  return (
    <LanguageContext.Provider
      value={{
        language,
        changeLanguage,
        loading,
        error,
        isEnglish,
        isFrench,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguageContext() {
  const context = useContext(LanguageContext);

  if (!context) {
    throw new Error(
      "useLanguageContext must be used within a LanguageProvider"
    );
  }

  return context;
}