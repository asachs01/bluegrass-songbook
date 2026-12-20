import { describe, it, expect } from "vitest";
import { holdWakeLock } from "./wakeLock";

/** A navigator that counts requests and hands out locks that record release. */
function fakeNavigator(respond?: () => Promise<never>) {
  const requests: string[] = [];
  const locks: { released: boolean }[] = [];
  const resolvers: (() => void)[] = [];
  const nav = {
    wakeLock: {
      request(type: "screen") {
        requests.push(type);
        if (respond) return respond();
        const lock = {
          released: false,
          release() {
            lock.released = true;
            return Promise.resolve();
          },
        };
        locks.push(lock);
        return new Promise<typeof lock>((resolve) => resolvers.push(() => resolve(lock)));
      },
    },
  };
  return { nav, requests, locks, grant: () => resolvers.splice(0).forEach((r) => r()) };
}

function fakeDocument() {
  const listeners = new Set<() => void>();
  return {
    visibilityState: "visible",
    addEventListener: (_: "visibilitychange", fn: () => void) => void listeners.add(fn),
    removeEventListener: (_: "visibilitychange", fn: () => void) => void listeners.delete(fn),
    change(state: string) {
      this.visibilityState = state;
      listeners.forEach((fn) => fn());
    },
    listeners,
  };
}

const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

describe("holdWakeLock", () => {
  it("asks for a screen lock once", () => {
    const { nav, requests } = fakeNavigator();
    holdWakeLock(nav, fakeDocument());
    expect(requests).toEqual(["screen"]);
  });

  it("releases it on cleanup and stops listening", async () => {
    const { nav, locks, grant } = fakeNavigator();
    const doc = fakeDocument();
    const release = holdWakeLock(nav, doc);
    grant();
    await settle();
    release();
    expect(locks[0].released).toBe(true);
    expect(doc.listeners.size).toBe(0);
  });

  it("asks again when the page becomes visible, not when it is hidden", () => {
    const { nav, requests } = fakeNavigator();
    const doc = fakeDocument();
    holdWakeLock(nav, doc);
    doc.change("hidden");
    expect(requests).toHaveLength(1);
    doc.change("visible");
    expect(requests).toHaveLength(2);
  });

  it("releases a lock that arrives after cleanup", async () => {
    const { nav, locks, grant } = fakeNavigator();
    const release = holdWakeLock(nav, fakeDocument());
    release();
    grant();
    await settle();
    expect(locks[0].released).toBe(true);
  });

  it("does nothing, without throwing, where unsupported or refused", async () => {
    expect(() => holdWakeLock({}, fakeDocument())()).not.toThrow();
    const { nav } = fakeNavigator(() => Promise.reject(new Error("low battery")));
    const release = holdWakeLock(nav, fakeDocument());
    await settle();
    expect(release).not.toThrow();
  });
});
