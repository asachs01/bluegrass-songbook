import { describe, it, expect, vi, afterEach } from "vitest";
import { THEME_KEY, applyTheme, nextTheme, readTheme, writeTheme } from "./theme";
import { THEME_COLOR } from "./themeColor";

afterEach(() => vi.unstubAllGlobals());

/** A stand-in page: the root element, and the theme-color tag when `withTag`. */
function stubPage(withTag: boolean) {
  const root = { dataset: {} as Record<string, string> };
  const bar: { color: string } = { color: THEME_COLOR.dark };
  const tag = {
    setAttribute: (name: string, value: string) => {
      if (name === "content") bar.color = value;
    },
  };
  vi.stubGlobal("document", {
    documentElement: root,
    querySelector: (selector: string) => (withTag && selector === 'meta[name="theme-color"]' ? tag : null),
  });
  return { root, bar };
}

function stubStorage(store: Record<string, string>) {
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => (k in store ? store[k] : null),
    setItem: (k: string, v: string) => {
      store[k] = v;
    },
  });
}

describe("theme", () => {
  it("keeps its choice under the songbook's own key", () => {
    expect(THEME_KEY).toBe("songbook.theme");
  });

  it("is dark when nothing is stored", () => {
    stubStorage({});
    expect(readTheme()).toBe("dark");
  });

  it("reads a stored light theme", () => {
    stubStorage({ [THEME_KEY]: "light" });
    expect(readTheme()).toBe("light");
  });

  it("treats any other stored value as dark, never as an unknown theme", () => {
    stubStorage({ [THEME_KEY]: "solarized" });
    expect(readTheme()).toBe("dark");
  });

  it("is dark, not a crash, when storage throws or is absent", () => {
    vi.stubGlobal("localStorage", {
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {
        throw new Error("blocked");
      },
    });
    expect(readTheme()).toBe("dark");
    expect(() => writeTheme("light")).not.toThrow();
    vi.unstubAllGlobals();
    // No `localStorage` at all, as in this node environment.
    expect(readTheme()).toBe("dark");
  });

  it("writes the choice under its key", () => {
    const store: Record<string, string> = {};
    stubStorage(store);
    writeTheme("light");
    expect(store[THEME_KEY]).toBe("light");
  });

  it("flips between the two themes", () => {
    expect(nextTheme("dark")).toBe("light");
    expect(nextTheme("light")).toBe("dark");
  });
});

describe("applyTheme", () => {
  it("sets the attribute the stylesheet keys on and the browser bar's colour together", () => {
    const { root, bar } = stubPage(true);
    applyTheme("light");
    expect(root.dataset.theme).toBe("light");
    expect(bar.color).toBe(THEME_COLOR.light);
    applyTheme("dark");
    expect(root.dataset.theme).toBe("dark");
    expect(bar.color).toBe(THEME_COLOR.dark);
  });

  it("still sets the theme on a page with no theme-color tag", () => {
    const { root } = stubPage(false);
    expect(() => applyTheme("light")).not.toThrow();
    expect(root.dataset.theme).toBe("light");
  });
});
