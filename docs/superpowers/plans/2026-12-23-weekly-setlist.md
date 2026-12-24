# Weekly setlist, set by the maintainer: implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** The Setlist screen shows a read-only list that ships with the app (`content/setlist.json`), set each week by `npm run setlist`, and the paste box, Edit and "+" are removed.

**Architecture:** A content file holds the jam's date and an ordered list of songs with keys, imported at build time like the charts, so the page makes no network call. Pure functions in `src/lib` check the file, build it from the leader's post (reusing `readPastedList`), and remember a player's key changes per phone against the list's identity. The screen renders the file; search only opens a song.

**Tech Stack:** TypeScript, React 19, Vite, Vitest (node environment, `renderToStaticMarkup` for components), `tsx` for scripts.

**Spec:** `docs/superpowers/specs/2026-12-23-weekly-setlist-design.md`

## Global Constraints

- No network call from the page. `vercel.json` and `scripts/securityHeaders.test.ts` do not change and must pass.
- Chords only: no lyrics, no melody.
- `main` is protected: branch, pull request, CI job `check`. Anything outward-facing (create or close an issue, push, open a PR, merge, deploy) waits for the maintainer's word. Never merge or deploy on your own.
- The repository is public: no wording from the leader's post in any file, test or fixture. Tests use invented posts and lists.
- Phones first, 360 by 640. Every control stays at least 44 px high (`scripts/touch-targets.test.ts`). The stylesheet may hold no rule for a class no component uses.
- Docs: decision records have `Status`, `Date recorded`, `Carried by` and four sections, at most 90 lines; the roadmap carries no dates and every `Now` bullet links its issue; no email address and no `@name` in any doc (`scripts/projectDocs.test.ts` checks both).
- Stage files by name. End every commit message with `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>` and the PR body with `🤖 Generated with [Claude Code](https://claude.com/claude-code)`.
- Checks: `npm test`, `npm run lint`, `npm run build`, `npm run validate:charts` (then `git diff --exit-code -- content/charts/index.json`).

## Review Focus

1. A post line with a song but no key: the song takes the chart's default key (Task 1, `buildJamList`).
2. A hand-edited `content/setlist.json`: impossible date, duplicate song, unknown song or key, a null date with songs (Task 1, `checkJamList` and `scripts/setlistFile.test.ts`).
3. Last week's key changes leaking into this week's list, including a corrected list with the same date (Task 1 `listId`, Task 2 `parseKeyPicks`).
4. Blocked browser storage, or an old `songbook.setlist.v1` record on the phone: the page renders and ignores it (Task 2 key constant, Task 3 `App.test.tsx`).
5. A post with Windows line endings, or a title with no key that the app lacks: read cleanly, and not reported, so the printout is what the maintainer checks (Task 1, `buildJamList`).

---

### Task 1: The rules for the list file

**Files:**
- Create: `src/lib/jamList.ts`, `src/lib/jamList.test.ts`, `content/setlist.json`, `scripts/setlistFile.test.ts`

**Interfaces:**
- Produces, from `src/lib/jamList.ts`:
  - `type JamSong = { slug: string; key: Key }`
  - `type JamList = { jam: string | null; songs: JamSong[] }` (`jam` is `YYYY-MM-DD`)
  - `isJamDate(value: string): boolean`
  - `checkJamList(raw: unknown, knownSlugs: ReadonlySet<string>): { ok: true; list: JamList } | { ok: false; problems: string[] }`
  - `jamLabel(jam: string): string` (`"Jam of Dec 27"`)
  - `listId(list: JamList): string`
  - `type BuiltJamList = { list: JamList; missing: string[] }`
  - `buildJamList(post: string, jam: string, charts: readonly Chart[]): BuiltJamList`
  - `refusal(built: BuiltJamList, allowMissing: boolean): string | null`

- [ ] **Step 1:** `git checkout -b feature/weekly-setlist`. Commit the two untracked docs (`docs/superpowers/specs/2026-12-23-weekly-setlist-design.md` and this plan) as "Add the design and plan for the weekly setlist".
- [ ] **Step 2: Write `src/lib/jamList.test.ts`.** Charts are `[{ ...MINOR_SONG, slug: "shady-grove" }, { ...ANGELINE, slug: "angeline-the-baker" }]` (fixtures in `src/lib/charts/fixtures.ts`; Shady Grove's default key is A, Angeline's is D). Tests:
  - `isJamDate`: true for `"2026-12-27"` and `"2028-02-29"`; false for `"2026-02-30"`, `"2026-13-01"`, `"2026-12-32"`, `"26-12-27"`, `"2026-12-27 "`, `""`, `"Dec 27"`.
  - `jamLabel`: `"2026-12-27"` gives `"Jam of Dec 27"`, `"2027-01-03"` gives `"Jam of Jan 3"`, `"not a date"` gives `"Jam of not a date"`.
  - `listId`: equal lists give equal ids; a changed key, a changed date and a changed order each give a different id.
  - `checkJamList`: a valid list and `{ jam: null, songs: [] }` are `ok` and return the list unchanged. Each of these is `ok: false`, and where the problem concerns a song its text names the slug: unknown slug, the same slug twice, key `"H"`, `jam` `"2026-02-30"`, `jam: null` with songs, and the non-lists `null`, `"x"`, `[]`, `{}`, `{ jam: "2026-12-27" }`, `{ jam: 5, songs: [] }`, `{ jam: null, songs: "x" }`.
  - `buildJamList` with `POST = "Plans for Sunday, bring a capo.\n\nShady Grove — A\nAngeline the Baker\nA Made Up Tune — D\nsee you there\n"` and jam `"2026-12-27"`: `list` is `{ jam: "2026-12-27", songs: [{ slug: "shady-grove", key: "A" }, { slug: "angeline-the-baker", key: ANGELINE.defaultKey }] }` and `missing` is `["A Made Up Tune"]`. A post of `"Shady Grove — A\r\nAngeline the Baker — D\r\n"` gives keys A and D. A title with no key and no chart (`"Some Talk Line"`) is in neither `songs` nor `missing`.
  - `refusal`: no songs gives a message containing `"No songs found"`; a missing title without `allowMissing` gives a message containing `"Not in the app yet: A Made Up Tune"` and `"--allow-missing"`; with `allowMissing`, or nothing missing, gives `null`.
- [ ] **Step 3:** Run `npx vitest run src/lib/jamList.test.ts`. Expected: FAIL, cannot find `./jamList`.
- [ ] **Step 4: Implement `src/lib/jamList.ts`.** Pure and zod-free, like `src/lib/setlist.ts` was. `isJamDate` needs a real calendar date (round-trip through `Date.UTC`, no local-time parsing). `jamLabel` uses a fixed month-name array, never `Intl`, so it cannot shift with the time zone. `listId` is the date plus each `slug:key` in order. `buildJamList` calls `readPastedList` and takes `key ?? chart.defaultKey`. `checkJamList` accepts `jam: null` only with no songs, and reports every problem it finds, not the first.
- [ ] **Step 5:** Run the same command. Expected: PASS.
- [ ] **Step 6:** Create `content/setlist.json` as `{ "jam": null, "songs": [] }` (two-space indent, trailing newline). Write `scripts/setlistFile.test.ts`: read the file and `content/charts/index.json` with `read` from `./processFiles.ts`, and expect `checkJamList(JSON.parse(...), slugs).ok` to be true, with the problems in the failure message. Also expect the manifest to hold more than 40 slugs, so the guard cannot pass on an empty set.
- [ ] **Step 7:** Run `npx vitest run src/lib/jamList.test.ts scripts/setlistFile.test.ts`. Expected: PASS. Commit "Add the rules for the week's list file" with the four files.

---

### Task 2: Remember a player's key changes per list

**Files:**
- Create: `src/lib/keyPicks.ts`, `src/lib/keyPicks.test.ts`

**Interfaces:**
- Produces, from `src/lib/keyPicks.ts`:
  - `KEY_PICKS_STORAGE_KEY = "songbook.keyPicks.v1"`
  - `type KeyPicks = Record<string, Key>` (chart id such as `chart:shady-grove`, to the key)
  - `parseKeyPicks(raw: string | null, forList: string): KeyPicks`
  - `serializeKeyPicks(forList: string, picks: KeyPicks): string`

- [ ] **Step 1: Write `src/lib/keyPicks.test.ts`.** Tests:
  - `KEY_PICKS_STORAGE_KEY` is `"songbook.keyPicks.v1"` and is not `"songbook.setlist.v1"`.
  - `parseKeyPicks(serializeKeyPicks("L1", { "chart:a": "G" }), "L1")` equals `{ "chart:a": "G" }`.
  - A record saved for `"L1"` read for `"L2"` is `{}`.
  - Never throws, and reads `{}` for `null`, `""`, `"{not json"`, `"[]"`, `"null"`, `"42"`, `'{"schemaVersion":2,"list":"L1","picks":{}}'`.
  - From a record holding `{ "chart:a": "G", "chart:b": "H", "chart:c": 5 }`, only `chart:a` is kept.
- [ ] **Step 2:** Run `npx vitest run src/lib/keyPicks.test.ts`. Expected: FAIL, cannot find `./keyPicks`.
- [ ] **Step 3: Implement `src/lib/keyPicks.ts`.** The stored record is `{ schemaVersion: 1, list, picks }`. Follow `src/lib/capoPrefs.ts` for the never-throws parsing and the real-key check (`KEYS` from `./pitch`).
- [ ] **Step 4:** Run the same command. Expected: PASS. Commit "Remember a player's key changes for one list" with both files.

---

### Task 3: The read-only Setlist screen

**Files:**
- Modify: `src/lib/setlist.ts` (rewritten), `src/lib/setlist.test.ts` (rewritten), `src/hooks/useSetlist.ts` (rewritten), `src/components/SetlistPage.tsx`, `src/components/SetlistPage.test.tsx`, `src/components/SetlistSongRoute.test.tsx`, `src/App.tsx`, `src/App.test.tsx`, `src/index.css`, `scripts/touch-targets.test.ts`, `src/lib/charts/pastedList.ts`, `src/lib/charts/pastedList.test.ts`
- Delete: `src/components/PastePreview.tsx`, `src/components/PastePreview.test.tsx`

**Interfaces:**
- Consumes: `JamList`, `listId` (Task 1); `KeyPicks`, `KEY_PICKS_STORAGE_KEY`, `parseKeyPicks`, `serializeKeyPicks` (Task 2).
- Produces:
  - `src/lib/setlist.ts`: `type SetlistEntry = { id: string; key: Key }`, `type Setlist = { jam: string | null; entries: SetlistEntry[] }`, `setlistFrom(list: JamList, picks: KeyPicks): Setlist` (id is `chartId(slug)`; the key is `picks[id] ?? song.key`).
  - `src/hooks/useSetlist.ts`: `useSetlist(): { setlist: Setlist; setKey: (id: string, key: Key) => void }`.
  - `src/components/SetlistPage.tsx`: `SetlistPage({ setlist: Setlist; charts: readonly Chart[]; onOpen(id: string): void })`, `FindResults({ query; charts; inList: ReadonlySet<string>; onOpen })` (was `AddResults`), `SetlistRows({ rows: readonly { entry: SetlistEntry; chart: Chart }[] })`. `AddBox` is gone.

- [ ] **Step 1: Change the tests first.**
  - `src/lib/setlist.test.ts`: replace it. `setlistFrom` maps each song to `{ id: "chart:<slug>", key }` in order and passes `jam` through; a pick overrides the key for its own id only; a pick for a song not in the list adds nothing; an empty list gives no entries.
  - `src/components/SetlistPage.test.tsx`: replace it. The `list` helper builds `{ jam, entries }`; `page` passes only `setlist`, `charts` and `onOpen`. Keep these, adapted: rows in order with key labels and `#/setlist/<slug>` links; an entry whose chart is gone is skipped; the search box sits above the rows; the Songbook link; the empty-catalogue note; the Browse button markup. Change or add: with `jam: "2026-12-27"` the page holds `<p class="setlist-jam">Jam of Dec 27</p>`, and with `jam: null` it holds no `setlist-jam`; the input is `aria-label="Find a song"` with `placeholder="Type a title"`; the page holds none of `setlist-edit`, `Edit`, `aria-label="Remove `, `aria-label="Move `, `setlist-result-add`, `<textarea`, `<dialog`, `paste`; an empty list says `No list yet. Search or browse for a song.` and still has the search box. `FindResults` tests: a match is a `setlist-result-open` button with no `+` button anywhere; a song already in the list still matches and shows `<span class="setlist-inlist">In list</span>`; none-yet and no-match notes as before.
  - `src/components/SetlistSongRoute.test.tsx`: the `Setlist` literal becomes `{ jam: null, entries: ... }`.
  - `src/App.test.tsx`: `SETLIST_LIST` becomes `'aria-label="Find a song"'`; in the last test, keep the `not.toContain("In list")` line and drop the `No songs yet` line (a shipped list is not always empty).
  - `scripts/touch-targets.test.ts`: `".setlist-add input,\n.tune-search"` becomes `".setlist-find input,\n.tune-search"`; remove `".setlist-result-add"` and `".paste-use,\n.paste-add,\n.paste-clear"` from the 44 px height list; remove `".setlist-row button"` and `".setlist-result-add"` from the 44 px width list.
  - `src/lib/charts/pastedList.test.ts`: remove the `looksLikeList` import and its whole `describe("looksLikeList", ...)` block.
- [ ] **Step 2:** Run `npx vitest run src/lib/setlist.test.ts src/components src/App.test.tsx scripts/touch-targets.test.ts src/lib/charts/pastedList.test.ts`. Expected: FAIL (missing exports, old markup).
- [ ] **Step 3: Rewrite `src/lib/setlist.ts`** to the interfaces above, keeping a short header comment that says the list is derived from the shipped file and the player's key picks. Nothing else stays: the add, remove, move, replace, merge, parse and serialize functions and the storage key go.
- [ ] **Step 4: Rewrite `src/hooks/useSetlist.ts`.** Import `content/setlist.json` and cast it to `JamList` (the charts do the same; `scripts/setlistFile.test.ts` is the check). `LIST_ID` is `listId(LIST)`. State is the `KeyPicks`, read once from `browserStorage(KEY_PICKS_STORAGE_KEY)` with `parseKeyPicks(storage.read(), LIST_ID)`, so it still degrades to memory when storage is blocked; `setlist` is `setlistFrom(LIST, picks)`; `setKey` updates the state and writes `serializeKeyPicks(LIST_ID, next)`. Follow `src/hooks/useCapoPrefs.ts` for shape and header comment.
- [ ] **Step 5: Rewrite `src/components/SetlistPage.tsx`.** Markup contract: the heading row as now but with no Edit button; then `<p className="setlist-jam">{jamLabel(setlist.jam)}</p>` when `setlist.jam !== null`; then `<div className="setlist-find">` holding `<input type="search" aria-label="Find a song" placeholder="Type a title" autoComplete="off" autoCapitalize="none">` and the results when searching (the existing `searching` rule); then the rows, or `<p className="setlist-note">No list yet. Search or browse for a song.</p>`; then the Browse button and its results. Remove the paste handling, the editing state and `AddBox`. Rename `AddResults` to `FindResults` and drop its `onAdd` and "+" button.
- [ ] **Step 6: Edit `src/App.tsx`.** Use `const { setlist, setKey } = useSetlist()`; pass `onSetKey={setKey}` to `SetlistSongRoute`; give `SetlistPage` only `setlist`, `charts` and an `onOpen` that sets `location.hash` to the song's setlist route and adds nothing. Remove the unused imports.
- [ ] **Step 7: Delete the dead code.** `git rm src/components/PastePreview.tsx src/components/PastePreview.test.tsx`; remove `looksLikeList` from `src/lib/charts/pastedList.ts` (keep `readPastedList` and its helpers, and update the file's header comment to say the post is read by the maintainer's script).
- [ ] **Step 8: Edit `src/index.css`.** Rename `.setlist-add` to `.setlist-find` (both rules); delete `.setlist-result-add`, `.setlist-row button` and the whole `.paste-*` block; add `.setlist-jam`: one muted line under the heading (`margin: 0.25rem 0 0; color: var(--text); font-size: 0.9rem;`).
- [ ] **Step 9:** Run `npm test && npm run lint && npm run build`. Expected: all PASS, with no unused-import errors from `tsc -b`.
- [ ] **Step 10:** Commit "Show the week's list read-only and remove the paste box" with the files above (`git add` the modified files by name; the two deletions are already staged).

---

### Task 4: `npm run setlist`

**Files:**
- Create: `scripts/set-setlist.ts`
- Modify: `package.json` (add `"setlist": "tsx scripts/set-setlist.ts"` to `scripts`)

**Interfaces:**
- Consumes: `isJamDate`, `jamLabel`, `buildJamList`, `refusal`, `checkJamList` (Task 1).
- Produces: the command `npm run setlist -- --date YYYY-MM-DD [--file <path>] [--allow-missing]`. The post comes from `--file`, or from standard input when no file is given. Exit 0: written. Exit 1: refused, nothing written. Exit 2: bad usage.

- [ ] **Step 1: Write `scripts/set-setlist.ts`**, in the style of `scripts/validate-charts.ts` (header comment with usage, a `main()` that does the I/O). Use `node:util` `parseArgs`. Order: `--date` missing or failing `isJamDate` is exit 2 with the usage text (never a default date); no post text is exit 2; read the charts from `content/charts/index.json`; `buildJamList`; print `jamLabel(date)`, then each song as `N. <title> — <key>`, then `Not in the app yet: ...` if any are missing; if `refusal(...)` is a message, print it and exit 1; run `checkJamList` on the result and exit 1 listing the problems if it fails; write `content/setlist.json` as two-space JSON with a trailing newline; print `Written: content/setlist.json`.
- [ ] **Step 2: Smoke-test it** with an invented post in the scratchpad directory (eight shipped titles with keys, plus a talk line), and check each outcome:
  - `npm run setlist -- --date 2026-12-27 --file <scratch>/post.txt` prints `Jam of Dec 27`, the eight songs and `Written: content/setlist.json`, and `git diff content/setlist.json` shows the eight songs.
  - The same post piped on standard input (`npm run setlist -- --date 2026-12-27 < <scratch>/post.txt`) gives the same file.
  - Without `--date`, with `--date 2026-02-30`, and with an empty file, each exits 2 (`echo $?`).
  - A post with one keyed title that has no chart exits 1 and leaves the file untouched; with `--allow-missing` it writes the other songs and still prints the missing title.
- [ ] **Step 3:** `git checkout -- content/setlist.json`, then `npm run lint && npm test && npm run build`. Expected: PASS. Commit "Add npm run setlist to set the week's list from the leader's post" with `scripts/set-setlist.ts` and `package.json`.

---

### Task 5: File the issue (waits for the maintainer's word)

**Files:** none in the repository. Draft the body in the scratchpad directory.

- [ ] **Step 1:** Ask the maintainer to approve creating, closing and commenting on issues. Then draft a body with the headings `### Why`, `### Acceptance criteria`, `### Guardrail check` (as issue 38 does), from the spec's Intent, Goals and Constraints. Title: "Set the week's list from the leader's post, read-only for players". Labels: `enhancement`, `from-the-jam`, `size:M` (ask the maintainer if they want another size). No usernames and no message text.
- [ ] **Step 2:** `gh issue create --title ... --label enhancement,from-the-jam,size:M --body-file <scratch>/issue.md`; note the number `N`. Put its card on the board as the others are.
- [ ] **Step 3:** `gh issue close 38 --reason "not planned" --comment "Superseded by #N: the maintainer sets the week's list, so no bot or share target is needed."` and `gh issue comment 35 --body "The paste box is replaced by #N, which ships the week's list with the app."`.

---

### Task 6: Records and docs

**Files:**
- Create: `docs/decisions/0012-the-weeks-list-ships-with-the-app.md`
- Modify: `docs/how-we-work.md`, `docs/roadmap.md`, `docs/risks.md`, `README.md`

- [ ] **Step 1: Write decision 0012.** Title `# 0012 The week's list ships with the app`; `Status: Accepted`; `Date recorded: 2026-12-23`; `Carried by:` a link to issue N and a note that the weekly-list pull request delivers it (add the PR link once it is open). Context: the page cannot fetch (0002), deploys are manual (0004), players should do nothing. Decision: the maintainer sets the list each week as `content/setlist.json`; players see it read-only; each update is a list-only release (a tag as 0007 requires, a GitHub Release, the deploy and the live check) with no release record and retro, the history of the file being its record; deploys stay manual even weekly. Consequences: the list is live only when released; a tab left open shows last week's list until reloaded, and the jam date shows it; one person is the way in; players cannot edit; key changes are kept per phone until the list changes. Revisit when: the weekly deploy becomes the bottleneck (decision 0004's trigger, so connecting Git is the option), the jam asks to edit lists, or a second person sets them. At most 90 lines.
- [ ] **Step 2: `docs/how-we-work.md`.** After Releases add `## The weekly list`: the five-step routine from the spec (post and date given; `npm run setlist`; the maintainer checks the printout against the post; pull request, CI, merge at their word; release at their word), and that a list-only release is a release but needs no record or retro.
- [ ] **Step 3: `docs/roadmap.md`.** Under Now add a second outcome: "The week's list is already in the app when a player opens it" with one bullet linking `https://github.com/pmconnolly80/bluegrass-songbook/issues/N`. No dates. At most 90 lines.
- [ ] **Step 4: `docs/risks.md`.** Add a row: a stale or wrong weekly list reaches the jam; Medium; Low; mitigation: the jam's date on the screen, a script that prints what it read and refuses a missing chart, and a CI check of the file; Owner Maintainer; Status Open. Six cells.
- [ ] **Step 5: `README.md`.** Change the intro's list of what it remembers to "a capo choice per key, a key you change on a song, light or dark"; replace the Setlist bullet with the week's list, set by the maintainer, in the leader's order and keys, with search finding any song and Prev and Next on each song; change the privacy sentence the same way; add a short section "How the week's list is set" with `npm run setlist -- --date 2026-12-27 --file post.txt` and a link to `docs/how-we-work.md`.
- [ ] **Step 6:** Run `npx vitest run scripts/projectDocs.test.ts`. Expected: PASS. Commit "Record the weekly list: decision, routine, roadmap, risk and README" with the five files.

---

### Task 7: Check at phone size and open the pull request

- [ ] **Step 1:** `npm run lint && npm test && npm run validate:charts && git diff --exit-code -- content/charts/index.json && npm run build`. Expected: all PASS, no diff.
- [ ] **Step 2: Look at it at 360×640.** Write a list of eight shipped titles with keys into the scratchpad directory, run `npm run setlist -- --date 2026-12-27 --file <that file>`, start `npm run dev`, and open `http://localhost:5173/#/setlist` in a browser emulating 360×640. Confirm: "Jam of Dec 27" under the heading, no Edit button, the search box above eight rows, no sideways scroll. Type part of a title: results show no "+", and tapping one opens the song without adding it (no "n of 8" for a song not on the list). Tap a list song: "1 of 8" with Prev and Next. Change its Jam key, go back (the row's key changed), reload (it persists). Change the file's date and reload (the change is gone). Then `git checkout -- content/setlist.json`.
- [ ] **Step 3:** Ask the maintainer's word, then `git push -u origin feature/weekly-setlist` and open the PR with the repo template: summary, `Refs #N`, the Definition of Done ticked (the 360×640 check is Step 2; the real-phone check is the maintainer's), AI assistance: yes, all parts, reviewed by the maintainer. Label `enhancement`. Add the PR link to decision 0012's `Carried by` in a follow-up commit.
- [ ] **Step 4:** Wait for the CI job `check` to be green, ask the maintainer for the real-phone check, and stop. The merge and the release are at their word.

---

### Task 8: The first list (needs the maintainer's input)

- [ ] **Step 1:** Ask for the leader's post and the jam's date. Write the post to a file in the scratchpad directory (never in the repository) and run `npm run setlist -- --date <date> --file <that file>`.
- [ ] **Step 2:** Show the printout, and have the maintainer check it against the post. If a title is not in the app, stop and tell them: either the chart is added first or the song is left out with `--allow-missing`, their call.
- [ ] **Step 3:** `npm test`, then commit "Set the list for the jam of <Mon D>" with `content/setlist.json` alone, and push to the same branch. After the merge and the release, the maintainer posts one line telling the jam the list is already in the app. A week later, ask the jam whether the list was there when they opened the app, and record what they say in a dated note under `docs/notes/` (the spec's success check).
