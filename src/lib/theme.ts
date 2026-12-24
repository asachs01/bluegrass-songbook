/**
 * The light/dark preference. Dark is the default and does not follow the
 * device. `localStorage` can throw or be absent (a private window, blocked site
 * data, the node test environment), so every access is guarded and the answer
 * is dark.
 */
export type Theme = "dark" | "light";

import { THEME_KEY } from "./themeKey";
import { THEME_COLOR } from "./themeColor";

export { THEME_KEY };

export function readTheme(): Theme {
  try {
    return localStorage.getItem(THEME_KEY) === "light" ? "light" : "dark";
  } catch {
    return "dark";
  }
}

export function writeTheme(theme: Theme): void {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // A theme that does not persist is a lost convenience, not an error.
  }
}

export function nextTheme(theme: Theme): Theme {
  return theme === "dark" ? "light" : "dark";
}

/**
 * Sets the attribute the stylesheet keys on, and the colour the browser paints
 * its own bar with, so the two change together. Browser only. A page with no
 * `theme-color` tag keeps its theme and loses only the bar.
 */
export function applyTheme(theme: Theme): void {
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", THEME_COLOR[theme]);
}
