/**
 * Where the setlist, the capo picks and the theme are kept: `localStorage`, on
 * this phone only. No network.
 */
export type KeyValueStorage = {
  read(): string | null;
  write(value: string): void;
};

export function memoryStorage(initial: string | null = null): KeyValueStorage {
  let value = initial;
  return {
    read: () => value,
    write: (next) => {
      value = next;
    },
  };
}

/**
 * `localStorage` under `storageKey`, with every access guarded.
 *
 * Reading or writing it throws outright in a private window and where site data
 * is blocked, and it is absent in a non-browser environment. Losing a saved
 * setlist is acceptable; taking the page down with it is not, so a failure
 * degrades to in-memory for the rest of the session.
 *
 * The degradation is sticky, via `degraded`, rather than caught independently
 * in each method. In Safari private browsing `getItem` keeps succeeding
 * (returning `null`) even while `setItem` always throws, so a write that fell
 * back to memory would otherwise be invisible to the very next read: the value
 * written on failure would never be reachable again, and the setlist would
 * silently empty on every read for the rest of the session.
 */
export function browserStorage(storageKey: string): KeyValueStorage {
  const fallback = memoryStorage();
  let degraded = false;
  return {
    read() {
      if (degraded) return fallback.read();
      try {
        return window.localStorage.getItem(storageKey);
      } catch {
        degraded = true;
        return fallback.read();
      }
    },
    write(value) {
      if (degraded) {
        fallback.write(value);
        return;
      }
      try {
        window.localStorage.setItem(storageKey, value);
      } catch {
        degraded = true;
        fallback.write(value);
      }
    },
  };
}
