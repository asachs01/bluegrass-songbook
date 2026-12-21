import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

type Header = { key: string; value: string };
type Rule = { source: string; headers: Header[] };
type Redirect = {
  source: string;
  destination: string;
  permanent?: boolean;
  has?: { type: string; value: string }[];
};
const config = JSON.parse(readFileSync(new URL("../vercel.json", import.meta.url), "utf8")) as {
  framework: string;
  outputDirectory: string;
  headers: Rule[];
  redirects: Redirect[];
};

const headersFor = (source: string): Header[] => config.headers.find((r) => r.source === source)?.headers ?? [];
const value = (source: string, key: string) => headersFor(source).find((h) => h.key === key)?.value;

// `vercel --prod` uploads the folder it is run in and reads `.vercelignore`, not
// `.gitignore`, so what must not be uploaded is named here.
const ignored = readFileSync(new URL("../.vercelignore", import.meta.url), "utf8")
  .split("\n")
  .map((line) => line.trim());

describe("hosting (vercel.json)", () => {
  it("keeps the working notes and the docs out of what a deploy uploads", () => {
    expect(ignored).toContain(".superpowers");
    expect(ignored).toContain("docs");
  });

  // The project is deployed from this folder, not from GitHub, so anything not
  // named here is uploaded to Vercel: tool state and local secrets included.
  it("keeps tool state and local secrets out of what a deploy uploads", () => {
    for (const name of [".omc", ".remember", ".playwright-mcp", ".env*"]) {
      expect(ignored, `${name} is uploaded by a deploy`).toContain(name);
    }
  });

  it("builds the static Vite app into dist", () => {
    expect(config.framework).toBe("vite");
    expect(config.outputDirectory).toBe("dist");
  });

  it("caches the hashed assets for good and the favicon for a week", () => {
    expect(value("/assets/(.*)", "Cache-Control")).toBe("public, max-age=31536000, immutable");
    expect(value("/favicon.svg", "Cache-Control")).toBe("public, max-age=604800");
  });

  // nosniff, the referrer policy and the page's security policy go out with
  // every path, not just "/": see scripts/securityHeaders.test.ts.
  it("serves the page fresh", () => {
    expect(value("/", "Cache-Control")).toBe("public, max-age=0, must-revalidate");
  });

  // A site that wants to show the songbook in a frame must be able to: nothing
  // here forbids it, so another site can host it later.
  it("sets no frame header", () => {
    const keys = config.headers.flatMap((r) => r.headers.map((h) => h.key.toLowerCase()));
    expect(keys).not.toContain("x-frame-options");
    expect(JSON.stringify(config.headers).toLowerCase()).not.toContain("frame-ancestors");
  });

  it("sends the setlist host to the Setlist page of the songbook, and only that host", () => {
    expect(config.redirects).toHaveLength(1);
    const [redirect] = config.redirects;
    expect(redirect.has).toEqual([{ type: "host", value: "setlist.peterconnolly.co" }]);
    expect(redirect.destination).toBe("https://songbook.peterconnolly.co/#/setlist");
    // Temporary: the pair of addresses is the owner's to change later.
    expect(redirect.permanent).toBe(false);
  });
});
