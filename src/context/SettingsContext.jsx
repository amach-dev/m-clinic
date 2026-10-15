import { createContext, useContext } from "react";
import useSettings from "../hooks/useSettings";

const SettingsContext = createContext(null);

export function SettingsProvider({ children }) {
  const settingsState = useSettings();

  return (
    <SettingsContext.Provider value={settingsState}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettingsContext() {
  const context = useContext(SettingsContext);

  if (!context) {
    throw new Error(
      "useSettingsContext must be used inside SettingsProvider"
    );
  }

  return context;
}