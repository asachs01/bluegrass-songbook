/**
 * Flips the theme and remembers it. The theme is read once per mount; the
 * inline script in index.html has already set the attribute before first
 * paint, so this only has to agree with it.
 */
import { useState } from "react";
import { applyTheme, nextTheme, readTheme, writeTheme } from "../lib/theme";

export function ThemeToggle() {
  const [theme, setTheme] = useState(readTheme);
  const target = nextTheme(theme);
  return (
    <button
      type="button"
      className="theme-toggle"
      aria-label={`Switch to ${target} theme`}
      onClick={() => {
        applyTheme(target);
        writeTheme(target);
        setTheme(target);
      }}
    >
      {theme === "dark" ? "☾ Dark" : "☀ Light"}
    </button>
  );
}
