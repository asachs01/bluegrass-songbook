/**
 * The saved setlist as React state. A ref keeps the newest value so two updates
 * in one tick both build on it, and every write goes through `update`, so state
 * and storage cannot diverge. Reading `window` is deferred to the first render's
 * initialiser, not module scope.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CHARTS, chartId } from "../lib/charts";
import { browserStorage } from "../lib/storage";
import {
  parseSetlist, serializeSetlist, SETLIST_STORAGE_KEY, type Setlist,
} from "../lib/setlist";

const KNOWN_IDS: ReadonlySet<string> = new Set(CHARTS.map((c) => chartId(c.slug)));

export function useSetlist(): { setlist: Setlist; update: (fn: (s: Setlist) => Setlist) => void } {
  const storage = useMemo(() => browserStorage(SETLIST_STORAGE_KEY), []);
  const [setlist, setSetlist] = useState<Setlist>(() => parseSetlist(storage.read(), KNOWN_IDS));
  const latest = useRef(setlist);
  useEffect(() => {
    latest.current = setlist;
  }, [setlist]);

  const update = useCallback(
    (fn: (s: Setlist) => Setlist) => {
      const next = fn(latest.current);
      if (next === latest.current) return;
      latest.current = next;
      setSetlist(next);
      storage.write(serializeSetlist(next));
    },
    [storage],
  );

  return { setlist, update };
}
