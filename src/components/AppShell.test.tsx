import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { AppShell } from "./AppShell";
import type { Route } from "../lib/route";

const shell = (route: Route) => renderToStaticMarkup(<AppShell route={route}>x</AppShell>);

describe("AppShell", () => {
  it("renders a header with the title, the two links and the toggle around its children", () => {
    const out = renderToStaticMarkup(
      <AppShell route={{ kind: "songbook" }}>
        <p>content here</p>
      </AppShell>,
    );
    expect(out).toContain('class="shell-logo"');
    expect(out).toContain("Bluegrass Songbook");
    expect(out).toContain('class="shell-nav"');
    expect(out).toContain('class="theme-toggle"');
    expect(out).toContain("<p>content here</p>");
  });

  it("links the songbook, then the setlist, and nothing else", () => {
    const out = shell({ kind: "songbook" });
    const hrefs = [...out.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
    // The title goes to the front page, which is the songbook.
    expect(hrefs).toEqual(["#/songbook", "#/songbook", "#/setlist"]);
    expect(out.indexOf('>Songbook</a>')).toBeLessThan(out.indexOf(">Setlist</a>"));
  });

  it("marks the current section, from the route, and only that one", () => {
    for (const route of [{ kind: "songbook" }, { kind: "songbook", slug: "a" }] as Route[]) {
      expect(shell(route).match(/aria-current="page"/g)).toHaveLength(1);
      expect(shell(route)).toMatch(/aria-current="page"[^>]*>Songbook</);
    }
    for (const route of [{ kind: "setlist" }, { kind: "setlist", slug: "a" }] as Route[]) {
      expect(shell(route).match(/aria-current="page"/g)).toHaveLength(1);
      expect(shell(route)).toMatch(/aria-current="page"[^>]*>Setlist</);
    }
  });

  it("tells one song from its list, in data-route, so CSS can tell a song screen", () => {
    expect(shell({ kind: "setlist" })).toContain('data-route="setlist"');
    expect(shell({ kind: "setlist", slug: "shady-grove" })).toContain('data-route="setlist-song"');
    expect(shell({ kind: "songbook" })).toContain('data-route="songbook"');
    expect(shell({ kind: "songbook", slug: "shady-grove" })).toContain('data-route="songbook-song"');
  });
});
