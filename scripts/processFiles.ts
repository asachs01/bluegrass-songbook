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

/** Every file with one of these extensions under a folder, at any depth, sorted. A missing folder has none. */
const filesUnder = (repoDir: string, exts: readonly string[]): string[] => {
  if (!exists(repoDir)) return [];
  return readdirSync(absolute(repoDir), { withFileTypes: true })
    .flatMap((entry) =>
      entry.isDirectory()
        ? filesUnder(`${repoDir}/${entry.name}`, exts)
        : exts.some((ext) => entry.name.endsWith(ext))
          ? [`${repoDir}/${entry.name}`]
          : [],
    )
    .sort();
};

/** The text formats this repository keeps under docs/ and .github/. */
const textExtensions = [".md", ".txt", ".yml", ".yaml", ".json", ".js"] as const;

/** Every Markdown file at the top of the repository, so a later CODE_OF_CONDUCT.md is covered without being listed. */
const rootMarkdown = (): string[] =>
  readdirSync(root, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".md"))
    .map((entry) => entry.name)
    .sort();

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
 * plus every text file under docs/ and .github/ at any depth. The working papers
 * (docs/superpowers, docs/probes) hold the most context, so they are scanned too,
 * and so are the workflow and dependency files, every other top-level Markdown file,
 * package.json and index.html: nothing in them looks like an address, and a file added
 * later is covered without anyone remembering to list it.
 */
export const allDocs = (): string[] =>
  [
    ...new Set([
      ...publicDocs(),
      ...rootMarkdown(),
      "package.json",
      "index.html",
      ...filesUnder("docs", textExtensions),
      ...filesUnder(".github", textExtensions),
    ]),
  ]
    .filter(exists)
    .sort();

/**
 * The @names in Markdown outside code, which is where GitHub would notify their owner.
 * An @ counts after a space, a line start or punctuation such as ( " or a comma, but not
 * inside an address (a@b.co), after an action's name (checkout@sha) or in a path (/@types).
 * Underscores count as spaces, because `_@name_` is italic text and still notifies.
 */
export const mentions = (markdown: string): string[] =>
  [...withoutCode(markdown).replace(/_/g, " ").matchAll(/(?:^|[^\w@/.+-])(@[A-Za-z0-9][A-Za-z0-9-]*)/g)].map((m) => m[1] ?? "");
