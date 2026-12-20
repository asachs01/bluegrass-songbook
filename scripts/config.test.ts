import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import config from "../vite.config";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");

describe("a static folder that works from any path", () => {
  it("builds with relative asset paths", () => {
    expect(config.base).toBe("./");
  });

  it("points at the favicon relatively", () => {
    expect(html).toContain('href="favicon.svg"');
  });

  it("has no root-absolute href or src except the dev entry", () => {
    const absolute = [...html.matchAll(/(?:href|src)="(\/[^"]*)"/g)].map((m) => m[1]);
    expect(absolute).toEqual(["/src/main.tsx"]);
  });
});
