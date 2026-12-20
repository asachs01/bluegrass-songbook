/**
 * The browser half of routing, kept to the smallest possible surface.
 *
 * Reading `window` is deferred into the initialiser and the effect rather than
 * done at module scope, because the tests render in `environment: "node"` where
 * there is no window, and because a module that touches the DOM on import
 * cannot be prerendered. The parsing this hook does not do lives in
 * `lib/route.ts`, where it is testable.
 */
import { useEffect, useState } from "react";
import { parseRoute, type Route } from "../lib/route";

export function useHashRoute(): Route {
  const [route, setRoute] = useState<Route>(() =>
    typeof window === "undefined" ? { kind: "songbook" } : parseRoute(window.location.hash),
  );

  useEffect(() => {
    function onHashChange() {
      setRoute(parseRoute(window.location.hash));
    }
    // The hash may already have changed between first render and this effect.
    onHashChange();
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  return route;
}
