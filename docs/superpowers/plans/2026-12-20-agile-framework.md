# Agile Project Framework Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the flow (issue forms, pull-request template, release checklist, labels, board) and the `docs/` evidence layer the design describes, with guard tests so CI fails if the process files drift.

**Architecture:** Markdown and YAML only, plus two vitest guard files and one helper under `scripts/` in the repo's existing style (`scripts/*.test.ts`, run by `npm test` and CI). No application code, no new dependency, no Action, no secret. Work lands in three pull requests; board, labels and issues are created in a live session with the owner because they are public and some GitHub settings are web-only.

**Tech Stack:** Markdown, GitHub issue forms (YAML), GitHub Projects v2, vitest 5, TypeScript 6 (`tsconfig.scripts.json`: `erasableSyntaxOnly`, `verbatimModuleSyntax`), `gh` CLI.

**Spec:** `docs/superpowers/specs/2026-12-20-agile-framework-design.md` (approved 2026-12-20). Read it first; this plan decides only what the spec leaves open.

## Global Constraints

- Everything written is public. Third parties by role (`the jam leader`, `the jam players`, `the maintainer`), never by name. No jam member's username or message text anywhere.
- No email address or other personal contact detail in any file. Contact paths are GitHub issues and the private "Report a vulnerability" form (`https://github.com/pmconnolly80/bluegrass-songbook/security/advisories/new`).
- Nothing from the owner's private work: no feature, repository, path, backlog name or numbering. Write everything fresh. Do not read or copy from any other project folder.
- **Owner gates:** pushing, opening or merging a pull request, creating labels/board/issues, tagging and publishing a release are public and need the owner's go-ahead each time. The owner runs their private word-list over the tracked files, `git log main..HEAD --format=%B` and the pull-request text before each merge; stop and hand over, never push first. Issue, label and board text is staged as files first (Tasks 1 and 11) and created only from those files.
- `main` accepts changes only by pull request with the `check` job green, admins included. Merge with `gh pr merge --merge --delete-branch` (matches history). A merge does not deploy; none of these merges is a release.
- No application code: do not touch `src/`, `content/`, `index.html`, `vercel.json`, `.github/workflows/`, `package.json`. No new dependency, no new Action, no repository secret.
- Every document is under one page: at most 90 lines. Seed with real material, not placeholders; where a fact is unknown write `to be confirmed`, never a guess.
- Board columns, in this order, spelled exactly: `Backlog → Ready → In progress → In review → Merged → Released`.
- Release tags are `YYYY.MM.DD`; a second release the same day appends `.2`. A release means the live site changed; docs-, process- and CI-only merges are not releases (no tag, no record).
- A pull request says `Closes #n` when nothing needs deploying and `Refs #n` when the live site will change (the release checklist then closes the issue).
- Size is a label (`size:S`, `size:M`, `size:L`) added at triage, not a form field.
- Commit messages end with the line `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`; pull-request bodies end with `🤖 Generated with [Claude Code](https://claude.com/claude-code)`. Steps below show only the subject.
- Run lint as `npx eslint . --ignore-pattern ".remember/**"` (an untracked local plugin folder breaks plain `npm run lint`; CI does not see it).
- Import helpers with a `.ts` extension, as `tsconfig.scripts.json` allows. Normalise `\r\n` before matching text (a Windows checkout must not turn a guard red).

## Review Focus

Failure modes the spec implies; each is pinned by a test in the task named.

1. A renamed or deleted doc leaves a relative link pointing nowhere. Expected: CI fails (Task 6).
2. An email address or an `@name` slips into public text (GitHub notifies whoever owns `@name`). Expected: CI fails (Task 6).
3. A guard passes vacuously because its directory is empty or a file moved. Expected: each guard asserts a minimum count of what it guards (Tasks 1, 7, 8, 11).
4. A CRLF checkout changes what a regex sees. Expected: no difference (Task 1, `normalise`).
5. A form field is made optional or renamed, or a label is used that does not exist. Expected: CI fails (Task 1).

## Amendments after the phase 1 review (2026-12-20)

Tasks 1–4 were built, then reviewed by a fresh reviewer; these changes were made and are now the plan:
- The guardrail check is a required **dropdown** on the idea and bug forms ("No…" / "Yes, or I am not sure: let's talk first"), not a checkbox that could only say no; the song-request form keeps a checkbox worded as something the requester controls. (Task 1)
- The release checklist is a **textarea holding seven `- [ ]` lines**, not required checkboxes, because GitHub refuses to submit a form with an unticked required box; `tag` is required. (Task 3)
- `.github/release.yml` gains a catch-all `"*"` category ("Other changes"), and the pull-request template asks for a label. (Task 3)
- The `Refs #n` wording says the merge **leaves the issue open, in Merged**, and no longer promises an automatic card move; Task 14 verifies what the board's rules do. (Tasks 2, 4, 14)
- Labels are created right after pull request 1 merges (Task 5 Step 5), not only in Task 14.
- The email and `@name` scan in Task 6 covers all public Markdown, including `docs/superpowers/` and `docs/probes/`.

## File Structure

| Path | Responsibility |
| --- | --- |
| `scripts/processFiles.ts` | Read-only helpers shared by the guards. |
| `scripts/processFiles.test.ts` | Tests of the helpers. |
| `scripts/processTemplates.test.ts` | Guards for `.github/` templates, `how-we-work.md`, `CONTRIBUTING.md`, README. |
| `scripts/projectDocs.test.ts` | Guards for the `docs/` evidence layer. |
| `.github/labels.json` | The one list of labels (name, color, description); forms, notes config and seed backlog are checked against it. |
| `.github/ISSUE_TEMPLATE/{idea,bug,song-request,release}.yml`, `config.yml` | Issue forms and chooser. |
| `.github/PULL_REQUEST_TEMPLATE.md`, `.github/release.yml` | Pull-request template; release-notes categories. |
| `docs/how-we-work.md`, `CONTRIBUTING.md` | The flow on a page; the outside-input stance. |
| `docs/{charter,roadmap,risks,suppliers,case-study}.md`, `docs/README.md` | Evidence layer and the five-minute tour. |
| `docs/decisions/NNNN-*.md`, `docs/releases/*.md`, `docs/notes/*.md` | Decision records, release records, dated notes (including the staged seed backlog). |

---

# Phase 1: Foundation (branch `docs/agile-framework`, which already carries the design and this plan)

### Task 1: Guard helpers, labels and the three issue forms

**Files:**
- Create: `scripts/processFiles.ts`, `scripts/processFiles.test.ts`, `scripts/processTemplates.test.ts`, `.github/labels.json`, `.github/ISSUE_TEMPLATE/{idea,bug,song-request}.yml`, `.github/ISSUE_TEMPLATE/config.yml`

**Interfaces:**
- Produces (`scripts/processFiles.ts`), all paths repo-relative with `/`:
  - `type FormItem = { type: string; id?: string; required: boolean }`
  - `normalise(text: string): string` (`\r\n` → `\n`)
  - `read(repoPath: string): string` (normalised); `exists(repoPath: string): boolean`
  - `filesIn(repoDir: string, ext: string): string[]` (files directly inside, sorted, `[]` if the directory is missing)
  - `formItems(yaml: string): FormItem[]` (one entry per element under `body:`; `required` is true if `required: true` appears anywhere in that element, which covers `validations` and checkbox options)
  - `formLabels(yaml: string): string[]` (reads a single-line `labels: ["a", "b"]`; `[]` if absent)
  - `withoutCode(markdown: string): string` (drops fenced blocks and inline code)
  - `relativeLinks(markdown: string): string[]` (targets of `[text](target)` that are not `http(s):`, `mailto:` or bare `#anchor`; fragment stripped)
  - `publicDocs(): string[]` (existing of: `README.md`, `CONTRIBUTING.md`, `SECURITY.md`, `docs/*.md`, `docs/{decisions,releases,notes}/*.md`; excludes `docs/superpowers` and `docs/probes`)
- Produces (`labels.json`): array of `{ name, color, description }` holding exactly: existing `bug`, `enhancement`, `documentation`, `dependencies` (use their current GitHub colors) and new `song-request`, `process`, `release`, `from-the-jam`, `size:S`, `size:M`, `size:L`.

- [ ] **Step 1: Write `scripts/processFiles.test.ts` (failing).** Tests: `normalise("a\r\nb")` is `"a\nb"`; `formItems` on a sample form returns `[{type:"markdown",required:false},{type:"textarea",id:"why",required:true},{type:"dropdown",id:"size",required:false},{type:"checkboxes",id:"guardrail",required:true}]` (the checkbox's `required: true` is on its option); `withoutCode` leaves no at-sign from an inline code span or a fenced block; `relativeLinks("[a](docs/x.md#h) [b](https://e.com) [c](#top)")` is `["docs/x.md"]`; `formLabels('labels: ["bug", "song-request"]')` is both.
- [ ] **Step 2: Run `npx vitest run scripts/processFiles.test.ts`.** Expect FAIL (module missing).
- [ ] **Step 3: Implement `scripts/processFiles.ts`** to the interface above; resolve paths from `new URL("../", import.meta.url)` with `fileURLToPath` (a folder name with a space must not break it).
- [ ] **Step 4: Run it again.** Expect PASS.
- [ ] **Step 5: Write `scripts/processTemplates.test.ts` (failing)** with `describe("issue forms")`:
  - `it("finds the forms it guards")`: `filesIn(".github/ISSUE_TEMPLATE", ".yml")` contains `bug.yml`, `config.yml`, `idea.yml`, `release.yml`, `song-request.yml` (release.yml arrives in Task 3, so assert it there; here assert the other four).
  - `it.each(["idea","bug","song-request"])("%s requires why, acceptance and a guardrail check")`: for ids `why`, `acceptance`, `guardrail`, `formItems(...).find(i => i.id === id)?.required` is `true`, with the id and form in the failure message.
  - `it.each(...)("%s applies only labels that exist")`: every `formLabels` entry is in `labels.json` names; `idea` has `enhancement`, `bug` has `bug`, `song-request` has `song-request`.
  - `it("switches blank issues off and links the private vulnerability form")`: `config.yml` contains `blank_issues_enabled: false` and `/security/advisories/new`.
  - `describe("labels.json")`: names are unique; colors match `/^[0-9a-f]{6}$/i`; all eleven pinned names are present.
- [ ] **Step 6: Run `npx vitest run scripts/processTemplates.test.ts`.** Expect FAIL.
- [ ] **Step 7: Create `.github/labels.json`, the three forms and `config.yml`.** Form content:
  - `idea.yml` ("Idea or task"), `bug.yml` ("Bug or test report"), `song-request.yml` ("Song request"); each `labels: ["<its label>"]` on one line.
  - Fields (ids pinned): `why` (textarea, required), `acceptance` (textarea, required: how we will know it is done; for a song request, "passes `npm run validate:charts` and fits one screen"), `guardrail` (checkboxes, one required option: "This adds no lyrics or melody, no network call and no account" — for a song request: "No lyrics or melody; the chords are an original arrangement"). `bug.yml` also has `steps` (textarea, required) and `device` (input, required: phone model and browser). `song-request.yml` also has `title` (input, required) and `key` (input, optional).
  - `config.yml`: `blank_issues_enabled: false`; one `contact_links` entry named "Report a security vulnerability" pointing at the advisories URL, with the line "Private report; see SECURITY.md".
  - Wording is yours; field ids, `required` and labels are pinned.
- [ ] **Step 8: Run `npx vitest run scripts/processTemplates.test.ts scripts/processFiles.test.ts`.** Expect PASS.
- [ ] **Step 9: Prove the guard can fail.** In `idea.yml` set the `why` validation to `required: false`; the guard goes red naming `idea: why`. Restore.
- [ ] **Step 10: Commit** `Add guard helpers, labels and the issue forms`.

### Task 2: Pull-request template

**Files:**
- Create: `.github/PULL_REQUEST_TEMPLATE.md`
- Modify: `scripts/processTemplates.test.ts`

**Interfaces:** Consumes `read`.

- [ ] **Step 1: Add `describe("pull-request template")` (failing):**
  - `it("says when to write Closes and when Refs")`: text matches `/Closes #/`, `/Refs #/` and mentions that the release closes the issue.
  - `it("carries the Definition of Done as unticked boxes")`: at least four `- [ ]` lines, mentioning CI, `360×640`, network calls and lyrics, and docs or decision records.
  - `it("says whether AI helped and who reviewed")`: contains `AI-assisted` and `Reviewed by`.
- [ ] **Step 2: Run it.** Expect FAIL.
- [ ] **Step 3: Write the template:** Summary; Linked issue (the Closes/Refs rule in two lines); the four Done boxes (CI green; phone check at 360×640 done per `docs/probes/one-screen-check.md`, or "no visible change"; no network calls and no lyrics or melody; docs and decision records updated where affected); `AI-assisted: yes/no, which parts` and `Reviewed by:`.
- [ ] **Step 4: Run it.** Expect PASS.
- [ ] **Step 5: Commit** `Add the pull-request template`.

### Task 3: Release checklist form and release-notes categories

**Files:**
- Create: `.github/ISSUE_TEMPLATE/release.yml`, `.github/release.yml`
- Modify: `scripts/processTemplates.test.ts`

**Interfaces:** Consumes `formItems`, `formLabels`, labels from `labels.json`.

- [ ] **Step 1: Add tests (failing):**
  - the issue-form listing now also contains `release.yml`;
  - `it("release checklist form has required steps")`: a `checkboxes` item `checklist` with `required: true`, and the text mentions `vercel deploy --prod`, `curl -I`, the phone check, closing the delivered issues and writing `docs/releases/`; `formLabels` is `["release"]`;
  - `it("release-notes config groups by labels that exist")`: `.github/release.yml` has `changelog:` and `categories:`, every list item under a `labels:` key is in `labels.json`, and together they cover `bug`, `enhancement`, `song-request`, `documentation`, `process` and `dependencies`.
- [ ] **Step 2: Run it.** Expect FAIL.
- [ ] **Step 3: Write both files.** Checklist boxes, in order: CI green on `main`; tag `YYYY.MM.DD` on the merge commit; GitHub Release with generated notes; `vercel deploy --prod --yes` run from a clean checkout of `main`; `curl -I` on the live address shows the Content-Security-Policy; phone check; close the issues delivered (moves them to Released); write `docs/releases/<tag>.md`. Notes config categories (titles yours): Fixes `bug`; Features `enhancement`; Charts `song-request`; Docs and process `documentation`, `process`; Dependencies `dependencies`; exclude label `release`.
- [ ] **Step 4: Run it.** Expect PASS.
- [ ] **Step 5: Commit** `Add the release checklist and release-notes categories`.

### Task 4: How we work, CONTRIBUTING, README

**Files:**
- Create: `docs/how-we-work.md`, `CONTRIBUTING.md`
- Modify: `README.md` (the `## Contributions` section), `scripts/processTemplates.test.ts`

**Interfaces:** Consumes `read`, `relativeLinks`, `exists`.

- [ ] **Step 1: Add tests (failing):**
  - `how-we-work.md` contains the exact column string, `Definition of Ready`, `Definition of Done`, `Closes` and `Refs`, the sentence that docs-, process- and CI-only merges are not releases, and every label name from `labels.json`; at most 90 lines.
  - `CONTRIBUTING.md` contains `chords only`, `licence`, links to `SECURITY.md` and `docs/how-we-work.md`, and every relative link resolves (`exists`); at most 90 lines.
  - `README.md` no longer contains `Not open yet`, and links to `CONTRIBUTING.md` and `docs/how-we-work.md`.
- [ ] **Step 2: Run it.** Expect FAIL.
- [ ] **Step 3: Write `docs/how-we-work.md`:** the six columns and what each means; intake (the forms; the maintainer files jam feedback on the jam's behalf with label `from-the-jam`, no usernames); Definition of Ready (why, acceptance criteria, a `size:*` label, no open guardrail question); Definition of Done (points to the pull-request template); the Closes/Refs rule; what a release is and is not, the checklist, the tag format; labels as a table from `labels.json`; per-release snapshot and retro (hand-filled from `gh` and git: lead time of the pull request, releases to date, CI pass rate, open risks; revisit a script at the third release); "nothing needs a meeting".
- [ ] **Step 4: Write `CONTRIBUTING.md`** from the spec's stance: issues and song requests welcome; pull requests welcome but not solicited, no promised response time; a chart is chords only and the contributor's own arrangement; opening a pull request means the contribution is under the project's licence (PolyForm Noncommercial 1.0.0); three starting points (chart writers → song-request form and the chart rules in the README; phone testers → bug form; developers → how-we-work); security reports go through SECURITY.md.
- [ ] **Step 5: Replace the README's `## Contributions` body** with two or three lines linking both files.
- [ ] **Step 6: Run `npm test`, `npx eslint . --ignore-pattern ".remember/**"`, `npx tsc -p tsconfig.scripts.json`.** Expect all clean.
- [ ] **Step 7: Commit** `Add how we work, CONTRIBUTING and the README contributions line`.

### Task 5: Ship pull request 1 (owner gates)

- [ ] **Step 1:** `npm test && npm run build`; both pass. Draft the pull-request body in the scratchpad (not the repo): what changed, that it changes no app file, the Done boxes ticked, the AI-assisted line.
- [ ] **Step 2: Hand to the owner for the word-scan** over tracked files, `git log main..HEAD --format=%B` and the drafted body, **and for a re-read of `CONTRIBUTING.md` and the README line** (the owner was unsure about the outside-input stance; done: they read it and are fine with it, and asked that the project stay adaptable, which `CONTRIBUTING.md` now says). Stop until the owner says the word-scan is clean.
- [ ] **Step 3: With the owner's go-ahead:** `git push -u origin docs/agile-framework`, `gh pr create`, wait for `check` green (`gh pr checks --watch`).
- [ ] **Step 4: With the owner's go-ahead:** `gh pr merge --merge --delete-branch`; then `git checkout main && git pull`. Confirm the live site is untouched (the merge deploys nothing).
- [ ] **Step 5: With the owner's go-ahead, right after the merge:** create the labels (Task 14 Step 2's command), because GitHub silently drops a form label that does not exist and song requests filed before then would arrive unlabelled. Also ask the owner what to do with the labels already on the repository that `labels.json` omits (`accessibility`, `javascript`, and GitHub's defaults including `good first issue` and `help wanted`, which invite contributors): adopt, keep or delete each.

---

# Phase 2: Seed (branch `process/seed` from updated `main`; its pull request uses the new template)

### Task 6: Docs guard and the charter

**Files:**
- Create: `scripts/projectDocs.test.ts`, `docs/charter.md`

**Interfaces:** Consumes `read`, `exists`, `publicDocs`, `relativeLinks`, `withoutCode`. Produces `requiredDocs: string[]` in the test file; later tasks append their paths to it.

- [ ] **Step 0: Start the branch.** `git checkout main && git pull && git checkout -b process/seed`.
- [ ] **Step 1: Write `scripts/projectDocs.test.ts` (failing):**
  - `const requiredDocs = ["docs/charter.md"]`; `it.each(requiredDocs)("%s exists and is under a page")` (≤ 90 lines).
  - `it("resolves every relative link in the public docs")`: for each of `publicDocs()`, every `relativeLinks` target exists relative to that file's folder; failure names file and target. Also asserts `publicDocs()` has at least 5 entries (guards against an empty list).
  - `it("holds no email address in any public file")`: over **every public Markdown file**, not only `publicDocs()`: add `allDocs(): string[]` to `scripts/processFiles.ts` (with a test) returning `publicDocs()` plus every `.md` under `docs/` at any depth, so `docs/superpowers/` and `docs/probes/` are scanned too (they are public and hold the most context), plus the files this plan adds under `.github/` (`ISSUE_TEMPLATE/*`, `PULL_REQUEST_TEMPLATE.md`, `release.yml`). No match of `/[\w.+-]+@[\w-]+\.[\w.]+/` except the one allowed address `noreply@anthropic.com` (the commit trailer). (Not the workflow files: `actions/checkout@<sha>` is not an address and is not ours to police.) The link check stays on `publicDocs()`.
  - `it("names nobody with an @mention")`: over the same files after `withoutCode`, no match of `/(^|\s)@[A-Za-z0-9_-]+/`.
  - `describe("charter")`: headings `## Why`, `## Goals`, `## Guardrails`, `## Success measures`, `## Roles`, `## Running costs` appear in that order; contains `jam leader` and `AI`.
- [ ] **Step 2: Run `npx vitest run scripts/projectDocs.test.ts`.** Expect FAIL (charter missing).
- [ ] **Step 3: Write `docs/charter.md`.** Why (chord charts for a bluegrass jam, one screen per song, any key); Goals (the product's, from README, plus that it is meant to adapt to what its users and builders need, within the guardrails); Guardrails (no lyrics or melody, no accounts, no network calls, noncommercial licence); Success measures (the four from design section 5); Roles (maintainer; stakeholders the jam leader and jam players, consulted informally in the group chat; contributors none yet, three kinds possible; the work is AI-assisted and the maintainer approves every merge and deploy); Running costs (one short paragraph: no cost is charged to the project; hosting and the domain are the maintainer's personal arrangements and their cost is not published; state no figure and no plan name).
- [ ] **Step 4: Run it.** Expect PASS. **Step 5: Commit** `Add the docs guard and the charter`.

### Task 7: Decision records

**Files:**
- Create: `docs/decisions/0001-…` to `0011-…` (kebab-case slugs from the titles below)
- Modify: `scripts/projectDocs.test.ts`

- [ ] **Step 1: Add `describe("decision records")` (failing):** `filesIn("docs/decisions", ".md")` has at least 11 files named `NNNN-slug.md`, numbered contiguously from `0001`; each has `Status:` in {Proposed, Accepted, Superseded}, `Date recorded: YYYY-MM-DD`, a non-empty `Carried by:` line, and headings `## Context`, `## Decision`, `## Consequences`, `## Revisit when`; at most 90 lines.
- [ ] **Step 2: Run it.** Expect FAIL.
- [ ] **Step 3: Write the eleven records** (each about fifteen lines; `Date recorded: 2026-12-20`; `Status: Accepted`):

| # | Title | Facts to record | Carried by |
| --- | --- | --- | --- |
| 1 | Charts hold chords only | No lyrics or melody, for copyright; the chart format rejects unknown fields | commit `1d72eea` |
| 2 | No accounts and no network calls | Enforced by the Content-Security-Policy in `vercel.json`, checked by `scripts/securityHeaders.test.ts` | PR #1 |
| 3 | Hash routes on static hosting | `dist/` is a plain static folder that works in a subfolder | commit `1d72eea` |
| 4 | Deploys stay manual | The Vercel project is not connected to Git; a merge is not live; revisit when releases are frequent or a second person deploys | PR #1 |
| 5 | Branch protection on `main` | Pull request and `check` required, no approvals required, applies to admins | repository settings, 2026-12-20 |
| 6 | Noncommercial licence | PolyForm Noncommercial 1.0.0; `LICENSE` is authoritative; `scripts/licence.test.ts` guards it | commit `1d72eea` |
| 7 | Date-tagged releases | `YYYY.MM.DD`, `.2` for a second the same day; alternatives: semantic versions | this change |
| 8 | Kanban with on-demand releases | The three approaches and why Kanban; reversible | this change |
| 9 | No frame-protection headers | So another site can embed the songbook; recorded in `scripts/hosting.test.ts`; revisit if embedding is abused | PR #1 |
| 10 | No code of conduct yet | Needs a private contact path and there is nobody to apply it to; revisit at the first outside contributor | this change |
| 11 | AI assistance is disclosed per change | PR template lines `AI-assisted` and `Reviewed by`; the maintainer approves every merge and deploy | this change |

- [ ] **Step 4: Run it.** Expect PASS. **Step 5: Commit** `Add the first eleven decision records`.

### Task 8: Risks and suppliers

**Files:**
- Create: `docs/risks.md`, `docs/suppliers.md`
- Modify: `scripts/projectDocs.test.ts` (append both to `requiredDocs`)

- [ ] **Step 1: Add tests (failing):** `risks.md` has a table with header `| Risk | Likelihood | Impact | Mitigation | Owner | Status |`, at least 9 rows, no empty cell, Likelihood and Impact in {Low, Medium, High}, Status in {Open, Mitigated, Accepted}. `suppliers.md` has headings `## GitHub`, `## Vercel`, `## Domain registrar`, and under each the labels `What it does:`, `If it goes away:`, `How to move:`, `Cost:`.
- [ ] **Step 2: Run it.** Expect FAIL.
- [ ] **Step 3: Write `risks.md`** with these rows (Owner `Maintainer` throughout; mitigations in your words from the facts given):

| Risk | Likelihood | Impact | Status | Mitigation facts |
| --- | --- | --- | --- | --- |
| Copyright exposure in charts | Low | High | Mitigated | format rejects lyrics and melody; CONTRIBUTING rules; maintainer reviews every chart |
| Takeover of the GitHub or Vercel account | Low | High | Open | secret scanning and push protection on; **maintainer to confirm two-factor on GitHub, Vercel and the registrar** |
| Compromised dependency or Action | Medium | High | Mitigated | Actions pinned to commits; Dependabot weekly with a 7-day cooldown; CSP blocks outbound requests |
| One-person dependency | High | Medium | Accepted | process lives in the repo; templates serve others |
| Host lock-in | Low | Low | Accepted | static folder runs on any host; move steps in `suppliers.md` |
| A manual deploy done wrongly | Medium | Medium | Mitigated | release checklist; `curl -I` verification; previous deployment as rollback |
| A header change breaks a deploy | Low | Medium | Mitigated | `scripts/securityHeaders.test.ts`; local header check |
| Contributor friction or weak contributions | Low | Low | Accepted | forms require why and acceptance; CONTRIBUTING sets the stance |
| Process overhead outgrows the project | Medium | Low | Open | each doc under a page; unused docs deleted at the next release and the deletion recorded |

- [ ] **Step 4: Write `suppliers.md`.** GitHub (repo, CI, board; move: any git host, CI is one file); Vercel (static hosting, headers in `vercel.json`; move: `dist/` works on any static host, headers need re-creating); Domain registrar (the maintainer's personal domain with `songbook.` and `setlist.` subdomains pointing at Vercel; name the registrar only if the read-only `vercel domains ls` shows it, otherwise say it is the maintainer's own). `Cost:` lines: GitHub `free tier`; Vercel and the domain `the maintainer's personal arrangement; not published`. No figure, no plan name.
- [ ] **Step 5: Run it.** Expect PASS. **Step 6: Commit** `Add the risk register and suppliers`.

### Task 9: Roadmap, kickoff note, case-study stub

**Files:**
- Create: `docs/roadmap.md`, `docs/notes/2026-12-20-framework-kickoff.md`, `docs/case-study.md`
- Modify: `scripts/projectDocs.test.ts` (append to `requiredDocs`)

- [ ] **Step 1: Add tests (failing):** `roadmap.md` has `## Now`, `## Next`, `## Later` in order and no ISO date (`/\d{4}-\d{2}-\d{2}/`); `filesIn("docs/notes", ".md")` has at least one file named `YYYY-MM-DD-*.md`; `case-study.md` contains `to be written after the first release`.
- [ ] **Step 2: Run it.** Expect FAIL.
- [ ] **Step 3: Write the roadmap** from design section 5 (outcomes, no dates): Now = remove the phone rough edges (disabled-looking buttons, dark browser bar in light mode, the key not kept); Next = easier to add a chart and to install (new-chart helper, home-screen icon and manifest); Later = what the jam and any builders ask for. Note that it is revisited at each release.
- [ ] **Step 4: Write the kickoff note** in the third person ("the maintainer"): why the framework exists (evidence of professional practice; there may never be another contributor), what "ingrained" means, link to the design. **Write the case-study stub** (one paragraph).
- [ ] **Step 5: Run it.** Expect PASS. **Step 6: Commit** `Add the roadmap, a kickoff note and a case-study stub`.

### Task 10: Baseline release record

**Files:**
- Create: `docs/releases/2026.12.20.md`
- Modify: `scripts/projectDocs.test.ts`

- [ ] **Step 1: Add `describe("release records")` (failing):** `filesIn("docs/releases", ".md")` has at least one file named `YYYY.MM.DD(.n)?.md`; each has `## Snapshot` with lines `Lead time:`, `Releases to date:`, `CI pass rate:`, `Open risks:` and `## Retro` with lines `Shipped:`, `Went well:`, `Did not:`, `Change:`, `Measure:`, all non-empty; the baseline file contains `reconstructed`.
- [ ] **Step 2: Run it.** Expect FAIL.
- [ ] **Step 3: Gather the numbers (read-only):** `gh pr view 1 --json createdAt,mergedAt`; `gh run list --workflow CI --limit 50 --json conclusion` (report "n of m runs", say the sample is small); count `Open` rows in `docs/risks.md`. Confirm which commit is live: the deployment list (`vercel ls`, scope from `vercel teams ls`) must show a production deployment created after PR #1's `mergedAt` and before any later push to `main`. If it cannot be confirmed, write that and do not claim it.
- [ ] **Step 4: Write the record.** Header: tag `2026.12.20`, commit `a394469` (PR #1), labelled *reconstructed from git, CI and deploy history*; the earlier launch predates this history and is not reconstructed; no issue exists because the work began in conversation. Snapshot from Step 3 (lead time is pull request opened to merged). Retro facts: Shipped = the security hardening (policy and headers, privacy and security docs, CI, Dependabot); Went well = two independent reviews found test weaknesses before release; Did not = a merge was first assumed to deploy, and the live headers showed it did not; Change = the board and PR template now separate merged from live; Measure = time from merge to verified live.
- [ ] **Step 5: Run it.** Expect PASS. **Step 6: Commit** `Add the reconstructed baseline release record`.

### Task 11: The staged seed backlog

**Files:**
- Create: `docs/notes/2026-12-20-seed-backlog.md`
- Modify: `scripts/projectDocs.test.ts`

**Interfaces:** Consumes `labels.json`. Produces the exact text Task 14 turns into issues: each item is `## N. <title>` followed by lines `Labels:`, `Why:`, `Acceptance:`, `Guardrail check:`.

- [ ] **Step 1: Add the guard (failing):** exactly the pinned titles below exist; each has non-empty `Why:`, `Acceptance:` and `Guardrail check:`; `Labels:` entries all exist in `labels.json` and include exactly one `size:*`; titles are at most 70 characters. (The 90-line cap does not apply to this file; every other test in `projectDocs.test.ts` still does.)
- [ ] **Step 2: Run it.** Expect FAIL.
- [ ] **Step 3: Write the eleven items** from the local, untracked build ledger `.superpowers/sdd/2026-12-20-songbook-repo/progress.md` (its list of deferred rough edges), restated in public words. Do not copy ledger text and commit nothing from `.superpowers/`. Pinned:

| # | Title | Labels |
| --- | --- | --- |
| 1 | Review Dependabot's major-version bump of `@types/node` | `dependencies`, `size:S` |
| 2 | Replace the stock favicon (the maintainer chooses) | `enhancement`, `size:S` |
| 3 | Make disabled Prev and Next buttons look disabled | `bug`, `size:S` |
| 4 | Keep the browser bar light in light mode | `bug`, `size:S` |
| 5 | Remember the key picked from the Songbook | `enhancement`, `size:M` |
| 6 | Keep open tabs in sync on the setlist and capo choice | `enhancement`, `size:M` |
| 7 | Bring accent backgrounds into the contrast check | `bug`, `size:M` |
| 8 | Stop a lowercase word after a hyphen being read as a key | `bug`, `size:S` |
| 9 | Make pasting a very long run of spaces fast | `bug`, `size:S` |
| 10 | Add a home-screen icon and web app manifest | `enhancement`, `size:M` |
| 11 | Add `npm run new-chart` for the three-step chart intake | `enhancement`, `size:M` |

  Items 3, 4 and 5 are the ones to mark *Ready* (they are the roadmap's "Now").
- [ ] **Step 4: Run it.** Expect PASS. **Step 5: Commit** `Stage the seed backlog for review`.

### Task 12: The docs tour

**Files:**
- Create: `docs/README.md`
- Modify: `README.md`, `scripts/projectDocs.test.ts`

- [ ] **Step 1: Add tests (failing):** `docs/README.md` links to `charter.md`, `how-we-work.md`, `roadmap.md`, `decisions/`, `risks.md`, `suppliers.md`, `releases/`, `notes/`, `case-study.md` in that order, each with a one-line description; the top-level README links to `docs/README.md`.
- [ ] **Step 2: Run it.** Expect FAIL. **Step 3: Write the tour** (a reading order, one line each, "start here" sentence) and add one line to the README's Contributions section linking it.
- [ ] **Step 4: Run `npm test`, lint, `npx tsc -p tsconfig.scripts.json`.** Expect clean. **Step 5: Commit** `Add the docs tour`.

### Task 13: Ship pull request 2 (owner gates)

- [ ] **Step 1:** `npm test && npm run build`. Draft the pull-request body with the new template filled in (this is the first change through it: `Closes #n` does not apply yet, there is no issue; say so).
- [ ] **Step 2: Hand to the owner:** the word-scan (files, commit messages, body) **and** a read-through of `docs/notes/2026-12-20-seed-backlog.md` as the single approval of the seed batch. Stop until both are clear.
- [ ] **Step 3:** With go-ahead: push, `gh pr create`, `gh pr checks --watch`, then (separate go-ahead) `gh pr merge --merge --delete-branch`.

---

# Phase 2b: Public setup with the owner present

### Task 14: Labels, board, automations, issues (live session)

No code; verify each step by reading the result back.

- [ ] **Step 1: Verify the web-only claim first.** Read GitHub's current Projects documentation (built-in workflows) and report whether workflows can be set through the API. If they can, say so and change Step 4 accordingly. Also verify **what each rule acts on**: GitHub's "pull request merged" rule sets the status of the merged pull request's own card, not of the issue it references, and the docs are silent on whether "item closed" fires for a merged pull request. If issue cards do not move on merge, the board holds issues only (do not auto-add pull requests, which would give every change two cards), the maintainer moves the issue's card to Merged at merge, and "item closed" is filtered to issues; `docs/how-we-work.md` already says the maintainer does it if the board does not.
- [ ] **Step 2: Labels (owner go-ahead).** For each object in `.github/labels.json`: `gh label create "<name>" --color <color> --description "<description>" --force`. Check with `gh label list`.
- [ ] **Step 3: Board.** Owner runs `gh auth refresh -s project` in their own terminal. Then (go-ahead) `gh project create --owner pmconnolly80 --title "Bluegrass Songbook"`, make it public (`gh project edit <number> --owner pmconnolly80 --visibility PUBLIC`), link it to the repo (`gh project link <number> --owner pmconnolly80 --repo pmconnolly80/bluegrass-songbook`). Replace the Status options with the six columns, in order (web interface if the CLI cannot).
- [ ] **Step 4: Automations (web, guided click by click).** Item added → `Backlog`; pull request merged → `Merged`; item closed → `Released`; item reopened → `Backlog`; auto-add new issues and pull requests from this repository. Note any free-plan limit hit and what was done instead.
- [ ] **Step 5: Issues (go-ahead already given by approving the staged file).** For each item in the staged file: `gh issue create --title "<title>" --label "<labels>" --body-file <file with Why, Acceptance, Guardrail check>`; body files are cut from the staged file, nothing re-typed. Items 3, 4, 5 → `Ready`; the rest → `Backlog`. Verify the board shows 11 cards in the right columns.
- [ ] **Step 6: Verify as a stranger:** `curl -sI <board URL>` returns 200 without credentials; open the new-issue chooser and confirm the three forms and the security link appear and a blank issue is not offered.

### Task 15: Baseline tag and GitHub Release (owner go-ahead)

- [ ] **Step 1:** Re-read Task 10's evidence; if the live deployment is not confirmed to come from `a394469`, stop and tell the owner instead.
- [ ] **Step 2:** With go-ahead: `git tag -a 2026.12.20 a394469 -m "Security hardening (reconstructed baseline)"` and `git push origin 2026.12.20`.
- [ ] **Step 3:** With go-ahead: `gh release create 2026.12.20 --verify-tag --generate-notes --title "2026.12.20 (reconstructed baseline)"`. Check the notes list PR #1 (it is unlabelled, so under "Other changes" is correct), and the release is visible logged out.

### Task 16: Pull request 3, link the board, issues and release

**Files:** Modify `docs/README.md`, `docs/roadmap.md`, `docs/releases/2026.12.20.md`, `scripts/projectDocs.test.ts`

- [ ] **Step 0: Start the branch.** `git checkout main && git pull && git checkout -b process/links`.
- [ ] **Step 1: Add tests (failing):** `docs/roadmap.md` contains at least three links beginning `https://github.com/pmconnolly80/bluegrass-songbook/issues/`; `docs/README.md` links the board (`https://github.com/users/pmconnolly80/projects/`) and the releases page.
- [ ] **Step 2: Run it.** Expect FAIL. **Step 3: Add the links** (roadmap "Now" items to their issues 3, 4, 5; tour to the board; baseline record to the GitHub Release).
- [ ] **Step 4:** `npm test`, lint, build. Then Task 13's gates for push, word-scan and merge, using the pull-request template with `Closes #n` where an issue exists (here none, say so).
- [ ] **Step 5: Final check from the spec's success test:** starting at `docs/README.md` with no help, answer what the project is, where it is going, the top risks, how work flows and what shipped last, and follow roadmap item → issue → pull request → release → record. Report any step that took more than one click.

---

## Self-review (run against the spec)

- Coverage: flow (Tasks 1–5), forms with required why/acceptance/guardrail (1), Done list (2), release form and notes (3), how-we-work and stance (4), evidence layer (6–12), baseline record (10, 15), seed backlog (11, 14), board and automations (14), guard tests (all), phasing and owner gates (5, 13, 14, 15, 16), success test (16). The first real release and the case study are follow-ons the spec names; no task builds them.
- Types: helper names used in later tasks (`read`, `exists`, `filesIn`, `formItems`, `formLabels`, `withoutCode`, `relativeLinks`, `publicDocs`, `normalise`) match Task 1.
- Proportion: shorter than the spec (about 340 lines against 416); code appears only as test names, assertions and interfaces.
