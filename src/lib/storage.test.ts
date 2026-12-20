import { afterEach, describe, it, expect, vi } from "vitest";
import { browserStorage, memoryStorage } from "./storage";

afterEach(() => vi.unstubAllGlobals());

type Backing = { getItem(key: string): string | null; setItem(key: string, value: string): void };
const stubWindow = (localStorage: Backing) => vi.stubGlobal("window", { localStorage });

describe("memoryStorage", () => {
  it("starts empty, or with what it is given, and holds what is written", () => {
    expect(memoryStorage().read()).toBeNull();
    const kept = memoryStorage("a");
    expect(kept.read()).toBe("a");
    kept.write("b");
    expect(kept.read()).toBe("b");
  });
});

describe("browserStorage", () => {
  it("reads and writes localStorage under its own key", () => {
    const data = new Map<string, string>();
    stubWindow({ getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v) });
    const storage = browserStorage("songbook.test");
    expect(storage.read()).toBeNull();
    storage.write("x");
    expect(data.get("songbook.test")).toBe("x");
    expect(storage.read()).toBe("x");
  });

  // A private window or blocked site data throws on every access. The page must
  // still work: the value is held for the session instead.
  it("reads null and holds a write when localStorage throws on get and on set", () => {
    const boom = () => {
      throw new Error("blocked");
    };
    stubWindow({ getItem: boom, setItem: boom });
    const storage = browserStorage("songbook.test");
    expect(() => storage.read()).not.toThrow();
    expect(storage.read()).toBeNull();
    expect(() => storage.write("x")).not.toThrow();
    expect(storage.read()).toBe("x");
  });

  // Safari's private mode: getItem keeps answering null while setItem always
  // throws, so a write that fell back to memory must still be what is read next.
  it("keeps a written value readable when only setItem throws", () => {
    stubWindow({
      getItem: () => null,
      setItem: () => {
        throw new Error("quota");
      },
    });
    const storage = browserStorage("songbook.test");
    storage.write("x");
    expect(storage.read()).toBe("x");
  });

  it("works with no window at all, as in a node test or a prerender", () => {
    const storage = browserStorage("songbook.test");
    expect(storage.read()).toBeNull();
    storage.write("x");
    expect(storage.read()).toBe("x");
  });
});
