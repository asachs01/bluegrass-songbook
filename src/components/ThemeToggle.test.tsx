import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { ThemeToggle } from "./ThemeToggle";

describe("ThemeToggle", () => {
  // Dark is the default, and in a node render there is no storage to say otherwise.
  it("offers the other theme than the one on show", () => {
    const out = renderToStaticMarkup(<ThemeToggle />);
    expect(out).toContain('aria-label="Switch to light theme"');
    expect(out).toContain("☾ Dark");
  });
});
