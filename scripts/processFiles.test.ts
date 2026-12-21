import { readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, it, expect } from "vitest";
import {
  allDocs,
  exists,
  filesIn,
  formItems,
  formLabels,
  mentions,
  normalise,
  publicDocs,
  read,
  relativeLinks,
  withoutCode,
} from "./processFiles.ts";

// The helpers behind the process guards (scripts/processTemplates.test.ts and
// scripts/projectDocs.test.ts). A guard built on a helper that quietly matches
// nothing would pass for the wrong reason, so the helpers are tested too.

const sampleForm = `name: Sample
description: A sample
labels: ["bug", "song-request"]
body:
  - type: markdown
    attributes:
      value: Say why.
  - type: textarea
    id: why
    attributes:
      label: Why
    validations:
      required: true
  - type: dropdown
    id: size
    attributes:
      label: Size
      options:
        - S
        - M
    validations:
      required: false
  - type: checkboxes
    id: guardrail
    attributes:
      label: Guardrail
      options:
        - label: No lyrics
          required: true
`;

describe("process file helpers", () => {
  it("turns Windows line endings into plain ones", () => {
    expect(normalise("a\r\nb")).toBe("a\nb");
  });

  it("reads a repository file without carriage returns", () => {
    expect(read("package.json")).toContain('"name": "bluegrass-songbook"');
    expect(read("package.json")).not.toContain("\r");
  });

  it("says whether a repository path exists, file or folder", () => {
    expect(exists("package.json")).toBe(true);
    expect(exists("docs")).toBe(true);
    expect(exists("docs/no-such-folder")).toBe(false);
  });

  it("lists the files of a folder by extension, and nothing for a missing folder", () => {
    expect(filesIn("docs/probes", ".md")).toEqual(["docs/probes/insulation-check.md", "docs/probes/one-screen-check.md"]);
    expect(filesIn("docs/no-such-folder", ".md")).toEqual([]);
  });

  it("reads the type, id and required flag of every form element", () => {
    expect(formItems(sampleForm)).toEqual([
      { type: "markdown", required: false },
      { type: "textarea", id: "why", required: true },
      { type: "dropdown", id: "size", required: false },
      { type: "checkboxes", id: "guardrail", required: true },
    ]);
  });

  it("reads the labels line of a form", () => {
    expect(formLabels(sampleForm)).toEqual(["bug", "song-request"]);
    expect(formLabels("name: no labels")).toEqual([]);
  });

  it("drops fenced and inline code", () => {
    const text = withoutCode("a `@x` b\n```\n@y\n```\nc");
    expect(text).not.toContain("@");
    expect(text).toContain("a");
    expect(text).toContain("c");
  });

  it("lists only links that point inside the repository, without fragments", () => {
    expect(relativeLinks("[a](docs/x.md#h) [b](https://e.com) [c](#top) [d](mailto:x@y.z)")).toEqual(["docs/x.md"]);
  });

  it("ignores a link that is only shown as code", () => {
    expect(relativeLinks("`[a](docs/x.md)`\n```\n[b](docs/y.md)\n```")).toEqual([]);
  });

  it("lists the public docs, and not the working papers", () => {
    const docs = publicDocs();
    expect(docs).toContain("README.md");
    expect(docs).toContain("SECURITY.md");
    expect(docs.some((p) => p.startsWith("docs/superpowers/") || p.startsWith("docs/probes/"))).toBe(false);
  });

  it("lists every public text file for the personal-detail scan, working papers included", () => {
    const docs = allDocs();
    expect(docs).toContain("README.md");
    expect(docs.some((p) => p.startsWith("docs/superpowers/"))).toBe(true);
    expect(docs.some((p) => p.startsWith("docs/probes/"))).toBe(true);
    expect(docs).toContain(".github/PULL_REQUEST_TEMPLATE.md");
    expect(docs).toContain(".github/release.yml");
    expect(docs).toContain(".github/ISSUE_TEMPLATE/idea.yml");
    // Not only Markdown: a probe script, label list, dependency config and workflow are public too.
    expect(docs).toContain("docs/probes/one-screen-probe.js");
    expect(docs).toContain(".github/labels.json");
    expect(docs).toContain(".github/dependabot.yml");
    expect(docs).toContain(".github/workflows/ci.yml");
    // Every Markdown file at the top of the repository, not a fixed few: a later CODE_OF_CONDUCT.md is covered unlisted.
    const top = readdirSync(fileURLToPath(new URL("../", import.meta.url))).filter((name) => name.endsWith(".md"));
    expect(top.length).toBeGreaterThanOrEqual(3);
    for (const name of top) expect(docs, name).toContain(name);
    expect(docs).toContain("package.json");
    expect(docs).toContain("index.html");
    expect(new Set(docs).size).toBe(docs.length);
    expect(docs.every(exists)).toBe(true);
  });

  it("finds an @mention after punctuation as well as after a space, and nothing that is not one", () => {
    expect(mentions("ask @alice, (@bob) and \"@carol\"\n@dave")).toEqual(["@alice", "@bob", "@carol", "@dave"]);
    expect(mentions("mail a@b.co, uses actions/checkout@3d3c42e, path node_modules/@types/node")).toEqual([]);
    expect(mentions("code `@x` and\n```\n@y\n```")).toEqual([]);
    // Emphasis with underscores still notifies the person it names.
    expect(mentions("thanks _@alice_ and *@bob*")).toEqual(["@alice", "@bob"]);
  });
});
