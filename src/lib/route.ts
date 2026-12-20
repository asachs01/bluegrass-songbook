/**
 * Hash routing, by hand and on purpose.
 *
 * Path routing needs a host rewrite rule to survive a deep link; a hash
 * survives on any host, in a subfolder, and from `file://`. That keeps the app
 * simple to put inside another website later.
 *
 * Everything unrecognised resolves to the Songbook rather than throwing: a hash
 * is user-editable text and a stale bookmark is an ordinary event, not an error.
 */

export type Route =
  /**
   * The setlist: the list (no slug) or one song's chart. An unknown or
   * malformed slug is parsed or dropped, never rejected: the renderer falls back
   * to the list.
   */
  | { kind: "setlist"; slug?: string }
  /**
   * The Songbook: find a called song (no slug) or its chart. Apart from the
   * setlist, and nothing on it writes there. Slugs are treated as the setlist's
   * are.
   */
  | { kind: "songbook"; slug?: string };

const SETLIST_PREFIX = "#/setlist";
const SONGBOOK_PREFIX = "#/songbook";

/** A malformed escape ("%" alone) throws URIError. A hand-edited URL can
 *  contain one, so every decode goes through here. */
function decode(raw: string): string | undefined {
  try {
    return decodeURIComponent(raw);
  } catch {
    return undefined;
  }
}

/** `<prefix>` or `<prefix>/<slug>`. A longer word that only starts with the
 *  prefix is not a match. A malformed or empty slug gives no slug, which keeps
 *  the list: it is the useful fallback. */
function listOrSong(hash: string, prefix: string): { slug?: string } | undefined {
  if (hash !== prefix && !hash.startsWith(`${prefix}/`)) return undefined;
  const slug = decode(hash.slice(prefix.length + 1));
  return slug === undefined || slug === "" ? {} : { slug };
}

export function parseRoute(hash: string): Route {
  const setlist = listOrSong(hash, SETLIST_PREFIX);
  if (setlist) return { kind: "setlist", ...setlist };
  const songbook = listOrSong(hash, SONGBOOK_PREFIX);
  if (songbook) return { kind: "songbook", ...songbook };
  // Anything else, including an empty hash, is the front page.
  return { kind: "songbook" };
}

export function formatRoute(route: Route): string {
  switch (route.kind) {
    case "setlist":
      return route.slug ? `${SETLIST_PREFIX}/${encodeURIComponent(route.slug)}` : SETLIST_PREFIX;
    case "songbook":
      return route.slug ? `${SONGBOOK_PREFIX}/${encodeURIComponent(route.slug)}` : SONGBOOK_PREFIX;
  }
}
