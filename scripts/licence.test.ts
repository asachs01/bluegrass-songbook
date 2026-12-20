import { describe, it, expect } from "vitest";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

// The PolyForm Noncommercial License 1.0.0 text, byte for byte, as the PolyForm
// project published it (tag 1.0.0). Everything in LICENSE below the notice line
// and the blank line after it must hash to this: a retyped or edited copy fails.
const TEXT_SHA256 = "c0ea4a896d2c8c394b29f9427589996db826cd501c512279ff0ed3ef48fabbe5";

const licence = readFileSync(new URL("../LICENSE", import.meta.url), "utf8");
const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));

describe("the licence", () => {
  it("starts with a Required Notice line that names the owner", () => {
    expect(licence.split("\n")[0]).toMatch(/^Required Notice: Copyright \(c\) 2026 \S/);
  });

  it("keeps a blank line between the notice and the text", () => {
    expect(licence.split("\n")[1]).toBe("");
  });

  it("holds the official text unchanged", () => {
    const text = licence.slice(licence.indexOf("\n") + 2);
    expect(createHash("sha256").update(text).digest("hex")).toBe(TEXT_SHA256);
  });

  it("is named in package.json by its SPDX id", () => {
    expect(pkg.license).toBe("PolyForm-Noncommercial-1.0.0");
  });
});
