import { describe, it, expect } from "vitest";
import { filesIn, formItems, formLabels, read } from "./processFiles.ts";

// How work flows through this project is enforced here, not only described:
// the issue forms must keep their required fields, and every label they or the
// release notes use must exist in .github/labels.json (the one list of labels).
// See docs/superpowers/specs/2026-12-20-agile-framework-design.md.

type Label = { name: string; color: string; description: string };
const labels = JSON.parse(read(".github/labels.json")) as Label[];
const labelNames = labels.map((label) => label.name);
const baseName = (repoPath: string): string => repoPath.split("/").pop() ?? repoPath;

const requestForms = ["idea", "bug", "song-request"] as const;
const formPath = (name: string): string => `.github/ISSUE_TEMPLATE/${name}.yml`;

describe("labels.json", () => {
  it("lists each label once, with a six-digit colour", () => {
    expect(new Set(labelNames).size).toBe(labelNames.length);
    for (const label of labels) expect(label.color, label.name).toMatch(/^[0-9a-f]{6}$/i);
  });

  it("holds the eleven labels the process uses", () => {
    for (const name of [
      "bug",
      "enhancement",
      "documentation",
      "dependencies",
      "song-request",
      "process",
      "release",
      "from-the-jam",
      "size:S",
      "size:M",
      "size:L",
    ]) {
      expect(labelNames, `${name} is missing from .github/labels.json`).toContain(name);
    }
  });
});

describe("issue forms", () => {
  it("finds the forms it guards", () => {
    const names = filesIn(".github/ISSUE_TEMPLATE", ".yml").map(baseName);
    for (const name of ["bug.yml", "config.yml", "idea.yml", "song-request.yml"]) {
      expect(names, `${name} is missing from .github/ISSUE_TEMPLATE`).toContain(name);
    }
  });

  it.each(requestForms)("%s requires why, acceptance and a guardrail check", (name) => {
    const items = formItems(read(formPath(name)));
    for (const id of ["why", "acceptance", "guardrail"]) {
      expect(items.find((item) => item.id === id)?.required, `${name}: ${id} must exist and be required`).toBe(true);
    }
  });

  it.each(requestForms)("%s applies only labels that exist", (name) => {
    const applied = formLabels(read(formPath(name)));
    expect(applied.length, `${name} applies no label`).toBeGreaterThan(0);
    for (const label of applied) expect(labelNames, `${name} applies a label that does not exist`).toContain(label);
  });

  it.each([
    ["idea", "enhancement"],
    ["bug", "bug"],
    ["song-request", "song-request"],
  ])("%s applies the %s label", (name, label) => {
    expect(formLabels(read(formPath(name)))).toContain(label);
  });

  it("asks a bug reporter for the steps and the device", () => {
    const items = formItems(read(formPath("bug")));
    for (const id of ["steps", "device"]) {
      expect(items.find((item) => item.id === id)?.required, `bug: ${id} must exist and be required`).toBe(true);
    }
  });

  it("asks a song requester for the title", () => {
    expect(formItems(read(formPath("song-request"))).find((item) => item.id === "title")?.required).toBe(true);
  });

  it("switches blank issues off and links the private vulnerability form", () => {
    const config = read(".github/ISSUE_TEMPLATE/config.yml");
    expect(config).toContain("blank_issues_enabled: false");
    expect(config).toContain("/security/advisories/new");
  });
});
