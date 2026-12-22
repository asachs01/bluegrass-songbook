import { describe, it, expect } from "vitest";
import { read } from "./processFiles.ts";

// Two rules about development-time dependencies, kept as guards so they hold
// without anyone remembering them (issues 5 and 43):
//
//   1. The Node type definitions follow the Node version CI and local development
//      run, which .nvmrc names. Types for a newer Node describe things the running
//      Node does not have, so code could pass the type check and fail when it runs.
//   2. Dependabot is told to skip major versions of the packages that cannot move
//      yet, so it does not keep opening a pull request that cannot be merged.

/** The first whole number in a version or range: "^24.13.3" gives 24. */
const majorOf = (versionOrRange: string): number => Number(/\d+/.exec(versionOrRange)?.[0] ?? Number.NaN);

/** True when the file has an ignore entry that skips major versions of this package. */
const skipsMajor = (dependabotYaml: string, name: string): boolean =>
  new RegExp(
    `dependency-name:\\s*"?${name.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&")}"?\\s*\\n\\s*update-types:\\s*\\[\\s*"version-update:semver-major"\\s*\\]`,
  ).test(dependabotYaml);

describe("dependency policy helpers", () => {
  it("reads the first number in a version or range", () => {
    expect(majorOf("^24.13.3")).toBe(24);
    expect(majorOf("24\n")).toBe(24);
    expect(majorOf("~6.0.2")).toBe(6);
    expect(majorOf("latest")).toBeNaN();
  });

  it("finds an ignore entry that skips majors, and nothing else", () => {
    const yaml = `    ignore:
      - dependency-name: "@types/node"
        update-types: ["version-update:semver-major"]
      - dependency-name: other
        update-types: ["version-update:semver-minor"]
`;
    expect(skipsMajor(yaml, "@types/node")).toBe(true);
    expect(skipsMajor(yaml, "other")).toBe(false);
    expect(skipsMajor(yaml, "typescript")).toBe(false);
  });
});

describe("dependency policy", () => {
  it("keeps the Node types on the major version of Node in .nvmrc", () => {
    const types = (JSON.parse(read("package.json")) as { devDependencies: Record<string, string> }).devDependencies["@types/node"];
    expect(types, "@types/node is a dev dependency").toBeDefined();
    expect(majorOf(types ?? "")).toBe(majorOf(read(".nvmrc")));
  });

  it("tells Dependabot to skip major versions of @types/node and typescript", () => {
    const yaml = read(".github/dependabot.yml");
    expect(skipsMajor(yaml, "@types/node")).toBe(true);
    expect(skipsMajor(yaml, "typescript")).toBe(true);
  });
});
