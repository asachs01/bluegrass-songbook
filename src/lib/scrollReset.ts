import type { Route } from "./route";

/**
 * Whether moving from `prev` to `next` is a new page, which starts at the top.
 * The hash router keeps the old page's scroll offset otherwise, so a song
 * opened from far down the list landed far down the chart. The first render has
 * nothing to reset from.
 */
export function shouldResetScroll(prev: Route | undefined, next: Route): boolean {
  if (prev === undefined) return false;
  if (prev.kind !== next.kind) return true;
  return prev.slug !== next.slug;
}
