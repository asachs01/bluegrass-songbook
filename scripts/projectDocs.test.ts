import { posix } from "node:path";
import { describe, it, expect } from "vitest";
import { allDocs, exists, publicDocs, read, relativeLinks, withoutCode } from "./processFiles.ts";

// Guards for the documents under docs/ (the project's evidence layer). They fail
// CI if a page is renamed and a link breaks, if a personal detail reaches a
// public file, or if a required page goes missing. The files these tests read
// are listed by scripts/processFiles.ts, which has its own tests, so an empty
// list cannot make a guard pass for the wrong reason.

// Later tasks add their pages to this list.
const requiredDocs = ["docs/charter.md"];

const lineCount = (text: string): number => text.replace(/\n$/, "").split("\n").length;

describe("required documents", () => {
  it.each(requiredDocs)("%s exists and is under a page", (path) => {
    expect(exists(path), `${path} is missing`).toBe(true);
    expect(lineCount(read(path)), `${path} is longer than 90 lines`).toBeLessThanOrEqual(90);
  });
});

describe("links and personal details in public files", () => {
  it("resolves every relative link in the public docs", () => {
    const docs = publicDocs();
    expect(docs.length).toBeGreaterThanOrEqual(5);
    const broken: string[] = [];
    for (const doc of docs) {
      for (const target of relativeLinks(read(doc))) {
        const resolved = posix.normalize(posix.join(posix.dirname(doc), decodeURIComponent(target))).replace(/\/$/, "");
        // A link that climbs out of the repository points nowhere either.
        if (resolved.startsWith("..") || !exists(resolved)) broken.push(`${doc} -> ${target}`);
      }
    }
    expect(broken, `links that point nowhere:\n${broken.join("\n")}`).toEqual([]);
  });

  // The one address that may appear is the commit trailer's. GitHub notifies
  // whoever owns an @name, so a stray @name is as much a leak as an address.
  it("holds no email address in any public file", () => {
    const files = allDocs();
    expect(files.length).toBeGreaterThanOrEqual(10);
    const found: string[] = [];
    for (const file of files) {
      for (const match of read(file).matchAll(/[\w.+-]+@[\w-]+\.[\w.]+/g)) {
        if (match[0] !== "noreply@anthropic.com") found.push(`${file}: ${match[0]}`);
      }
    }
    expect(found, `email addresses found:\n${found.join("\n")}`).toEqual([]);
  });

  it("names nobody with an @mention", () => {
    const found: string[] = [];
    for (const file of allDocs()) {
      for (const match of withoutCode(read(file)).matchAll(/(^|\s)@[A-Za-z0-9_-]+/g)) {
        found.push(`${file}: ${match[0].trim()}`);
      }
    }
    expect(found, `@mentions found:\n${found.join("\n")}`).toEqual([]);
  });
});

describe("charter", () => {
  const charter = (): string => read("docs/charter.md");

  it("has its sections, in order", () => {
    const headings = ["## Why", "## Goals", "## Guardrails", "## Success measures", "## Roles", "## Running costs"];
    const positions = headings.map((heading) => charter().indexOf(`\n${heading}\n`));
    expect(positions.every((p) => p >= 0), `a charter heading is missing: ${positions.join(",")}`).toBe(true);
    expect([...positions].sort((a, b) => a - b)).toEqual(positions);
  });

  it("names the jam leader and says the work is AI-assisted", () => {
    expect(charter()).toContain("jam leader");
    expect(charter()).toContain("AI");
  });
});
