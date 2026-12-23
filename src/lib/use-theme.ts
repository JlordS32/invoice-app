import { useSyncExternalStore } from "react";

export type Theme = "light" | "dark";

export const THEME_KEY = "invoice-app:theme";
const THEME_EVENT = "invoice-app:theme-change";
const DARK_QUERY = "(prefers-color-scheme: dark)";

const readChoice = (): Theme | null => {
  try {
    const stored = window.localStorage.getItem(THEME_KEY);
    return stored === "light" || stored === "dark" ? stored : null;
  } catch {
    return null;
  }
};

const isDark = () => document.documentElement.classList.contains("dark");

const apply = (theme: Theme) =>
  document.documentElement.classList.toggle("dark", theme === "dark");

const currentTheme = (): Theme =>
  readChoice() ?? (window.matchMedia(DARK_QUERY).matches ? "dark" : "light");

const subscribe = (onChange: () => void) => {
  const system = window.matchMedia(DARK_QUERY);
  const sync = () => {
    apply(currentTheme());
    onChange();
  };
  system.addEventListener("change", sync);
  window.addEventListener("storage", sync);
  window.addEventListener(THEME_EVENT, onChange);
  return () => {
    system.removeEventListener("change", sync);
    window.removeEventListener("storage", sync);
    window.removeEventListener(THEME_EVENT, onChange);
  };
};

const setTheme = (theme: Theme) => {
  apply(theme);
  try {
    window.localStorage.setItem(THEME_KEY, theme);
  } finally {
    window.dispatchEvent(new Event(THEME_EVENT));
  }
};

export const useTheme = () => {
  const dark = useSyncExternalStore(subscribe, isDark);
  return { dark, toggleDark: () => setTheme(dark ? "light" : "dark") };
};
