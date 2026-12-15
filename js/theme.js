export const THEME_KEY = "settings.themePreference";

/** @typedef {'system' | 'light' | 'dark'} ThemePreference */

/** @type {ThemePreference[]} */
export const THEME_OPTIONS = ["system", "light", "dark"];

/** @type {Record<ThemePreference, string>} */
export const THEME_LABELS = {
  system: "Системная",
  light: "Светлая",
  dark: "Тёмная",
};

/**
 * @returns {ThemePreference}
 */
export function getStoredTheme() {
  const raw = localStorage.getItem(THEME_KEY);
  if (raw === "light" || raw === "dark" || raw === "system") return raw;
  return "system";
}

/**
 * @param {ThemePreference} preference
 */
export function setStoredTheme(preference) {
  localStorage.setItem(THEME_KEY, preference);
  applyTheme(preference);
}

/**
 * @param {ThemePreference} [preference]
 */
export function applyTheme(preference = getStoredTheme()) {
  const root = document.documentElement;
  if (preference === "system") {
    root.removeAttribute("data-theme");
  } else {
    root.setAttribute("data-theme", preference);
  }
}

export function watchSystemTheme() {
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  const sync = () => {
    if (getStoredTheme() === "system") applyTheme("system");
  };
  media.addEventListener("change", sync);
  return () => media.removeEventListener("change", sync);
}
