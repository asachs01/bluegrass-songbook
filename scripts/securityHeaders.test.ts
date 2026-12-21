import { describe, it, expect } from "vitest";
import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

/**
 * The browser-enforced half of the privacy promise in the README: the app makes
 * no network calls, so the page's Content-Security-Policy forbids them. These
 * tests pin the policy in vercel.json to that promise and to the one inline
 * script the page needs.
 *
 * If one fails after you changed something on purpose, the message says what to
 * update. Do not loosen the check to make it pass.
 */

type Header = { key: string; value: string };
type Rule = { source: string; headers: Header[] };
const config = JSON.parse(readFileSync(new URL("../vercel.json", import.meta.url), "utf8")) as {
  headers: Rule[];
};
const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");

/** The rule for every path: a page can be reached at /index.html as well as /. */
const ALL_PATHS = "/(.*)";
const headerValue = (key: string): string | undefined =>
  config.headers
    .find((r) => r.source === ALL_PATHS)
    ?.headers.find((h) => h.key.toLowerCase() === key.toLowerCase())?.value;

/** Every directive of a policy in order, repeats kept: a browser obeys only the first of a repeat. */
function directiveList(policyText: string): [string, string[]][] {
  return policyText
    .split(";")
    .map((d) => d.trim().split(/\s+/))
    .filter(([name]) => name !== "")
    .map(([name, ...sources]) => [name, sources]);
}
const policy = () => Object.fromEntries(directiveList(headerValue("Content-Security-Policy") ?? ""));

/** The bodies of the inline scripts in a page, however the tag is written; scripts with a src are not inline. */
function inlineScripts(page: string): string[] {
  return [...page.matchAll(/<script\b(?![^>]*\bsrc\s*=)[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1]);
}

/** True if the source calls a way of sending data out of the page. */
function callsNetwork(source: string): boolean {
  return /\bfetch\s*\(|\b(?:XMLHttpRequest|WebSocket|EventSource|sendBeacon|RTCPeerConnection)\b/.test(source);
}

describe("Content-Security-Policy (vercel.json)", () => {
  it("is set by exactly one rule, the one for every path", () => {
    const setters = config.headers.filter((r) =>
      r.headers.some((h) => h.key.toLowerCase() === "content-security-policy"),
    );
    expect(setters.map((r) => r.source)).toEqual([ALL_PATHS]);
  });

  it("repeats no directive, since a browser obeys only the first of a repeat", () => {
    const names = directiveList(headerValue("Content-Security-Policy") ?? "").map(([name]) => name);
    expect(names.length).toBeGreaterThan(0);
    expect(new Set(names).size).toBe(names.length);
  });

  // The theme script in index.html runs before first paint, so it stays inline
  // and is allowed by its hash. Any edit to it, even a space, changes the hash.
  it("allows the one inline script by its hash, and no other inline script", () => {
    const inline = inlineScripts(html);
    expect(inline).toHaveLength(1);
    const hash = `'sha256-${createHash("sha256").update(inline[0]).digest("base64")}'`;
    expect(
      policy()["script-src"],
      `index.html's inline script changed. Put ${hash} in script-src in vercel.json.`,
    ).toContain(hash);
  });

  // Pinned whole, not checked piece by piece: every way of loosening it (a host,
  // a scheme, a keyword, a wildcard) is a change to this object, made on purpose.
  it("is exactly this policy: nothing leaves the page and nothing outside it comes in", () => {
    const [inline] = inlineScripts(html);
    const hash = `'sha256-${createHash("sha256").update(inline).digest("base64")}'`;
    expect(policy()).toEqual({
      "default-src": ["'none'"],
      "script-src": ["'self'", hash],
      "style-src": ["'self'"],
      "img-src": ["'self'"],
      "connect-src": ["'none'"],
      "base-uri": ["'none'"],
      "form-action": ["'none'"],
      "object-src": ["'none'"],
    });
  });
});

describe("other headers (vercel.json)", () => {
  it("sends nosniff and a strict referrer policy with every path, assets included", () => {
    expect(headerValue("X-Content-Type-Options")).toBe("nosniff");
    expect(headerValue("Referrer-Policy")).toBe("strict-origin-when-cross-origin");
  });

  /** "camera=(), geolocation=(self)" -> { camera: "()", geolocation: "(self)" } */
  const permissions = (): Record<string, string> =>
    Object.fromEntries(
      (headerValue("Permissions-Policy") ?? "")
        .split(",")
        .map((p) => p.trim())
        .filter((p) => p !== "")
        .map((p) => p.split("=") as [string, string]),
    );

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

describe("inlineScripts (the finder these tests rely on)", () => {
  it("finds an inline script however its tag is written", () => {
    expect(inlineScripts("<script>a()</script>")).toEqual(["a()"]);
    expect(inlineScripts('<script type="module">b()</script>')).toEqual(["b()"]);
    expect(inlineScripts("<SCRIPT>c()</SCRIPT>")).toEqual(["c()"]);
  });

  it("ignores a script loaded from a file", () => {
    expect(inlineScripts('<script src="x.js"></script>')).toEqual([]);
    expect(inlineScripts('<script type="module" crossorigin src="./a.js"></script>')).toEqual([]);
  });
});

describe("callsNetwork (the detector the scan below relies on)", () => {
  it.each([
    'fetch("https://x.example")',
    "fetch('/a')",
    "fetch(`/a`)",
    "fetch(url)",
    "fetch ( url )",
    "window.fetch(u)",
    "new XMLHttpRequest()",
    "new WebSocket(u)",
    "new EventSource(u)",
    "navigator.sendBeacon(u, d)",
    "new RTCPeerConnection()",
  ])("catches %s", (source) => {
    expect(callsNetwork(source)).toBe(true);
  });

  it.each(["prefetch(x)", "refetchAll()", "const fetchSize = 3", "// no fetching here"])(
    "leaves %s alone",
    (source) => {
      expect(callsNetwork(source)).toBe(false);
    },
  );
});

describe("no network calls", () => {
  const SRC = fileURLToPath(new URL("../src/", import.meta.url));
  const sources = readdirSync(SRC, { recursive: true, encoding: "utf8" })
    .filter((f) => /\.(m?[jt]sx?)$/.test(f) && !/\.test\.[jt]sx?$/.test(f))
    .map((f) => ({ file: f, text: readFileSync(join(SRC, f), "utf8") }));

  it("finds the app's source files, so the checks below are not vacuous", () => {
    expect(sources.length).toBeGreaterThan(20);
  });

  it("uses no fetch, XMLHttpRequest, WebSocket, EventSource, sendBeacon or WebRTC", () => {
    expect(sources.filter((s) => callsNetwork(s.text)).map((s) => s.file)).toEqual([]);
  });

  it("loads nothing from another site in index.html", () => {
    expect(html).not.toMatch(/(src|href)\s*=\s*["']\s*(https?:)?\/\//i);
  });
});
