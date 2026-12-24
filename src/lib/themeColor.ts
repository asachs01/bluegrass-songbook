/** The colour the browser paints its own bar with (the `theme-color` setting),
 *  one per theme. Each is that theme's page background (`--bg` in index.css), so
 *  the bar and the page read as one. Its own module, like `themeKey.ts`, so the
 *  build-time tests that pin index.html and the stylesheet to it need no DOM types. */
export const THEME_COLOR = {
  dark: "#0F1115",
  light: "#FBF8F3",
} as const;
