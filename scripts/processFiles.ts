import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";

// Read-only helpers for the process guards. Every path is repository-relative
// with "/" separators; the root is found from this file, not from where the
// tests are run, and with fileURLToPath so a folder name with a space still works.

export type FormItem = { type: string; id?: string; required: boolean };

const root = fileURLToPath(new URL("../", import.meta.url));
const absolute = (repoPath: string): string => root + repoPath;

/** A Windows checkout must not change what a pattern sees. */
export const normalise = (text: string): string => text.replace(/\r\n/g, "\n");

export const read = (repoPath: string): string => normalise(readFileSync(absolute(repoPath), "utf8"));

export const exists = (repoPath: string): boolean => existsSync(absolute(repoPath));

/** The files directly inside a folder with this extension, sorted. A missing folder has none. */
export const filesIn = (repoDir: string, ext: string): string[] => {
  if (!exists(repoDir)) return [];
  return readdirSync(absolute(repoDir))
    .filter((name) => name.endsWith(ext) && statSync(absolute(`${repoDir}/${name}`)).isFile())
    .sort()
    .map((name) => `${repoDir}/${name}`);
};

/**
 * One entry per element under `body:` of an issue form. `required` is true when
 * `required: true` appears anywhere in the element, which covers a field's
 * `validations` and a checkbox option alike.
 */
export const formItems = (yaml: string): FormItem[] => {
  const body = normalise(yaml).split(/^body:\s*$/m)[1];
  if (body === undefined) return [];
  return body
    .split(/^\s*- type:\s*/m)
    .slice(1)
    .map((element) => {
      const type = (element.split("\n")[0] ?? "").trim();
      const id = /^\s+id:\s*(\S+)/m.exec(element)?.[1];
      return { type, ...(id === undefined ? {} : { id }), required: /required:\s*true/.test(element) };
    });
};

/** The labels a form applies, from a single line `labels: ["a", "b"]`. */
export const formLabels = (yaml: string): string[] => {
  const line = /^labels:\s*\[(.*)\]\s*$/m.exec(normalise(yaml));
  if (line === null) return [];
  return [...(line[1] ?? "").matchAll(/"([^"]+)"/g)].map((m) => m[1] ?? "");
};

/** Markdown with closed fenced blocks and inline code removed. */
export const withoutCode = (markdown: string): string =>
  normalise(markdown)
    .replace(/```[\s\S]*?```/g, "")
    .replace(/~~~[\s\S]*?~~~/g, "")
    .replace(/`[^`\n]*`/g, "");

/** Targets of `[text](target)` that point inside the repository, without any `#fragment`. */
export const relativeLinks = (markdown: string): string[] => {
  const targets: string[] = [];
  for (const match of withoutCode(markdown).matchAll(/\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)) {
    const target = match[1] ?? "";
    if (target.startsWith("#") || /^[a-z][a-z0-9+.-]*:/i.test(target)) continue;
    const path = target.split("#")[0]?.split("?")[0] ?? "";
    if (path !== "") targets.push(path);
  }
  return targets;
};

/** Every file with this extension under a folder, at any depth, sorted. A missing folder has none. */
const filesUnder = (repoDir: string, ext: string): string[] => {
  if (!exists(repoDir)) return [];
  return readdirSync(absolute(repoDir), { withFileTypes: true })
    .flatMap((entry) =>
      entry.isDirectory()
        ? filesUnder(`${repoDir}/${entry.name}`, ext)
        : entry.name.endsWith(ext)
          ? [`${repoDir}/${entry.name}`]
          : [],
    )
    .sort();
};

/** The documents a visitor reads: not the working papers under docs/superpowers or docs/probes. */
export const publicDocs = (): string[] =>
  [
    "README.md",
    "CONTRIBUTING.md",
    "SECURITY.md",
    ...filesIn("docs", ".md"),
    ...["decisions", "releases", "notes"].flatMap((folder) => filesIn(`docs/${folder}`, ".md")),
  ].filter(exists);

/**
 * Every public text file the personal-detail scan covers: the visitor-facing docs
 * plus every Markdown file under docs/ at any depth (the working papers hold the
 * most context, so they are scanned too) and the GitHub templates. Not the
 * workflow files: `actions/checkout@<sha>` is not an address and is not ours to police.
 */
export const allDocs = (): string[] =>
  [
    ...new Set([
      ...publicDocs(),
      ...filesUnder("docs", ".md"),
      ...filesIn(".github/ISSUE_TEMPLATE", ".yml"),
      ".github/PULL_REQUEST_TEMPLATE.md",
      ".github/release.yml",
    ]),
  ]
    .filter(exists)
    .sort();
