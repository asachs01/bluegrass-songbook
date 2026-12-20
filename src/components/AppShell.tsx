/**
 * The header and the content column: the title, the two places to go, and the
 * theme switch.
 */
import type { ReactNode } from "react";
import { formatRoute, type Route } from "../lib/route";
import { ThemeToggle } from "./ThemeToggle";

/** The route kind, except that one song is told apart from its list (CSS hides the header by it). */
function routeAttr(route: Route): string {
  return route.slug ? `${route.kind}-song` : route.kind;
}

export function AppShell({ route, children }: { route: Route; children: ReactNode }) {
  const current = (kind: Route["kind"]) => (route.kind === kind ? "page" : undefined);
  return (
    <>
      <header className="shell-bar" data-route={routeAttr(route)}>
        <a className="shell-logo" href={formatRoute({ kind: "songbook" })}>
          <span className="shell-logo-text">Bluegrass Songbook</span>
        </a>
        <nav className="shell-nav" aria-label="Sections">
          <a href={formatRoute({ kind: "songbook" })} aria-current={current("songbook")}>
            Songbook
          </a>
          <a href={formatRoute({ kind: "setlist" })} aria-current={current("setlist")}>
            Setlist
          </a>
        </nav>
        <ThemeToggle />
      </header>
      <main className="shell-body">{children}</main>
    </>
  );
}
