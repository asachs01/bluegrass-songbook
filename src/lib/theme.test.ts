import { describe, it, expect, vi, afterEach } from "vitest";
import { THEME_KEY, nextTheme, readTheme, writeTheme } from "./theme";

afterEach(() => vi.unstubAllGlobals());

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
