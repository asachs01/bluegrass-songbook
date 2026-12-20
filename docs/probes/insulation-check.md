# Does it run from a folder, and is the licence in place?

Checked 2026-12-20, before the first push. Re-run it before the repo is shared.

## Nothing that is not this project's

A list of words that must not appear is kept outside this repo, on purpose: a
public copy should not spell it out. It is run over every tracked file and over
the built `dist/`, and both come back empty. Two checks of a different shape
agree: `ls content` shows `charts` and `titles.txt` only, and `dist/` holds
`index.html`, `assets/` and `favicon.svg` (no audio, no other folder).

**A check that checks nothing.** The first run used `git grep -E` with `\b` for a
word boundary, found nothing, and was wrong: on macOS `-E` does not understand
`\b`, so every pattern written with it matched nothing. It was caught by planting
a forbidden word in a tracked file and seeing the search stay silent. With `-P`
the same list found a few real lines, which were fixed. **Plant a word and watch
the search find it before trusting a silent result**, and run it on the final
tree: `-P` still cannot see a word inside an identifier (`_` counts as a word
character).

## Licence (PolyForm Noncommercial 1.0.0)

- `LICENSE` is the only licence file (no `COPYING*`, nothing else).
- The word "polyform" is in `LICENSE`, `package.json`, `package-lock.json` (a
  generated copy of the `package.json` field), `README.md`, the licence test, and
  this folder. It is in no screen and nothing built: not in `src/`, `index.html`,
  `public/` or `dist/`.
- Changing one word of `LICENSE` makes `scripts/licence.test.ts` fail ("holds the
  official text unchanged"); `git checkout -- LICENSE` put it back and the test
  passed.
- Dependencies' own notices inside `dist/assets/*.js` and `package-lock.json` are
  theirs and stay.

## What a public copy shows

- Every commit carries its author's name and the email address from their git
  configuration. The address is chosen on purpose and is in the history, not in
  any file.
- No secrets: `.env*`, `.vercel`, `node_modules` and `dist` are ignored.

## It runs from a folder

Built, then `dist/` copied to `<tmp>/somewhere/songbook/` and served from
`<tmp>` with `python3 -m http.server` (so the app is not at the server's root).
Opened at `/somewhere/songbook/#/songbook`:

- It loads, styled. The page, stylesheet, script and favicon were the only
  requests, and **all of them under `/somewhere/songbook/`**; the server log
  shows no request to the server root.
- A song opens by its address (`#/setlist/old-home-place`).
- A song added to the setlist is still there after a reload
  (`songbook.setlist.v1` in the browser's local storage).
- Links resolve inside the folder (`/somewhere/songbook/#/setlist/old-home-place`).
- The folder's address must end in `/` (or `index.html`), because the paths are
  relative to it.
