const THEME_KEY = "clinic-theme";

export const THEMES = {
  LIGHT: "light",
  DARK: "dark",
  SYSTEM: "system",
};

export function getStoredTheme() {
  try {
    const stored = localStorage.getItem(THEME_KEY);

    if (Object.values(THEMES).includes(stored)) {
      return stored;
    }
  } catch (error) {
    console.warn("Unable to read theme preference:", error);
  }

  return THEMES.SYSTEM;
}

export function getSystemTheme() {
  if (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches
  ) {
    return THEMES.DARK;
  }

  return THEMES.LIGHT;
}

export function getResolvedTheme(theme) {
  return theme === THEMES.SYSTEM
    ? getSystemTheme()
    : theme;
}

export function applyTheme(theme) {
  const resolvedTheme = getResolvedTheme(theme);

  document.documentElement.setAttribute(
    "data-theme",
    resolvedTheme
  );

  return resolvedTheme;
}

export function saveTheme(theme) {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch (error) {
    console.warn("Unable to save theme preference:", error);
  }
}