import { describe, it, expect } from "vitest";
import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

/**
 * The browser-enforced half of the privacy promise in the README: the app makes
 * no network calls, so the page's Content-Security-Policy forbids them. These
 * tests pin the policy in vercel.json to that promise and to the one inline
 * script the page needs.
 */

type Header = { key: string; value: string };
type Rule = { source: string; headers: Header[] };
const config = JSON.parse(readFileSync(new URL("../vercel.json", import.meta.url), "utf8")) as {
  headers: Rule[];
};
const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");

/** Everything the policy rule sets, for every path (a page can be reached at /index.html too). */
const ALL_PATHS = "/(.*)";
const headerValue = (key: string): string | undefined =>
  config.headers
    .find((r) => r.source === ALL_PATHS)
    ?.headers.find((h) => h.key.toLowerCase() === key.toLowerCase())?.value;

/** "a 'x'; b 'y' 'z'" -> { a: ["'x'"], b: ["'y'", "'z'"] } */
function directives(policy: string): Record<string, string[]> {
  return Object.fromEntries(
    policy
      .split(";")
      .map((d) => d.trim().split(/\s+/))
      .filter(([name]) => name !== "")
      .map(([name, ...sources]) => [name, sources]),
  );
}

const policy = () => directives(headerValue("Content-Security-Policy") ?? "");

describe("Content-Security-Policy (vercel.json)", () => {
  it("is sent with every path", () => {
    expect(headerValue("Content-Security-Policy")).toBeTruthy();
  });

  it("denies everything by default and forbids every network call", () => {
    expect(policy()["default-src"]).toEqual(["'none'"]);
    expect(policy()["connect-src"]).toEqual(["'none'"]);
  });

  it("forbids plugins, a rewritten base address and form posts", () => {
    expect(policy()["object-src"]).toEqual(["'none'"]);
    expect(policy()["base-uri"]).toEqual(["'none'"]);
    expect(policy()["form-action"]).toEqual(["'none'"]);
  });

  it("allows scripts and styles from the site itself only", () => {
    expect(policy()["script-src"]).toContain("'self'");
    expect(policy()["style-src"]).toEqual(["'self'"]);
    expect(policy()["img-src"]).toEqual(["'self'"]);
  });

  it("never loosens the policy: no unsafe keywords, wildcards or outside origins", () => {
    expect(Object.keys(policy()).length).toBeGreaterThan(0);
    for (const [name, sources] of Object.entries(policy())) {
      for (const source of sources) {
        expect(source, `${name} allows ${source}`).not.toMatch(/unsafe-|^\*$|^https?:|^data:|^blob:/);
      }
    }
  });

  // The theme script in index.html runs before first paint, so it stays inline
  // and is allowed by its hash. Any edit to it, even a space, changes the hash;
  // this fails until vercel.json is given the new one.
  it("allows the inline theme script by its hash, and no other inline script", () => {
    const inline = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
    expect(inline).toHaveLength(1);
    const hash = createHash("sha256").update(inline[0]).digest("base64");
    expect(policy()["script-src"]).toContain(`'sha256-${hash}'`);
  });

  it("does not forbid framing: the owner left that open on purpose (hosting.test.ts)", () => {
    expect(headerValue("Content-Security-Policy")?.toLowerCase()).not.toContain("frame-ancestors");
  });
});

describe("Permissions-Policy (vercel.json)", () => {
  const permissions = () => directivesOfPermissions(headerValue("Permissions-Policy") ?? "");

  /** "camera=(), geolocation=(self)" -> { camera: "()", geolocation: "(self)" } */
  function directivesOfPermissions(value: string): Record<string, string> {
    return Object.fromEntries(
      value
        .split(",")
        .map((p) => p.trim())
        .filter((p) => p !== "")
        .map((p) => p.split("=") as [string, string]),
    );
  }

  it("turns off the camera, microphone and location, which the app never uses", () => {
    expect(permissions().camera).toBe("()");
    expect(permissions().microphone).toBe("()");
    expect(permissions().geolocation).toBe("()");
  });

  it("leaves screen wake-lock alone: the song screens keep the phone awake", () => {
    expect(Object.keys(permissions()).length).toBeGreaterThan(0);
    expect(Object.keys(permissions())).not.toContain("screen-wake-lock");
  });
});

describe("no network calls", () => {
  const SRC = new URL("../src/", import.meta.url).pathname;
  const sources = readdirSync(SRC, { recursive: true, encoding: "utf8" })
    .filter((f) => /\.tsx?$/.test(f) && !/\.test\.tsx?$/.test(f))
    .map((f) => ({ file: f, text: readFileSync(join(SRC, f), "utf8") }));

  it("finds the app's source files, so the checks below are not vacuous", () => {
    expect(sources.length).toBeGreaterThan(20);
  });

  it("uses no fetch, XMLHttpRequest, WebSocket, EventSource or sendBeacon", () => {
    const network = /\b(fetch\s*\(|XMLHttpRequest|WebSocket|EventSource|sendBeacon)\b/;
    expect(sources.filter((s) => network.test(s.text)).map((s) => s.file)).toEqual([]);
  });

  it("loads nothing from another site in index.html", () => {
    expect(html).not.toMatch(/(src|href)\s*=\s*["']\s*(https?:)?\/\//i);
  });
});
