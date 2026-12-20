import { useEffect } from "react";
import { holdWakeLock } from "../lib/wakeLock";

/** Holds the screen on while `active`. */
export function useWakeLock(active: boolean): void {
  useEffect(() => {
    if (!active) return;
    return holdWakeLock(navigator, document);
  }, [active]);
}
