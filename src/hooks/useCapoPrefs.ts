/**
 * The capo pick as React state, kept on this phone. Same shape as `useSetlist`:
 * state and storage change together, and `browserStorage` falls back to memory
 * when the browser blocks storage, so the pick still holds for the session and
 * the page never breaks. Reading `window` waits for the first render.
 */
import { useCallback, useMemo, useState } from "react";
import { CAPO_PREFS_STORAGE_KEY, parseCapoPrefs, serializeCapoPrefs } from "../lib/capoPrefs";
import type { CapoPrefs } from "../lib/charts/capoWays";
import { browserStorage } from "../lib/storage";

export function useCapoPrefs(): [CapoPrefs, (next: CapoPrefs) => void] {
  const storage = useMemo(() => browserStorage(CAPO_PREFS_STORAGE_KEY), []);
  const [prefs, setPrefs] = useState<CapoPrefs>(() => parseCapoPrefs(storage.read()));
  const set = useCallback(
    (next: CapoPrefs) => {
      setPrefs(next);
      storage.write(serializeCapoPrefs(next));
    },
    [storage],
  );
  return [prefs, set];
}
