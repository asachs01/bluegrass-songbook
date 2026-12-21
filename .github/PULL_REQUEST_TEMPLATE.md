## Summary

What changes, and why, in a few lines.

## Linked issue

- `Closes #n` if nothing needs deploying (documentation, process or CI only): merging closes the issue and its card moves to Released.
- `Refs #n` if the live site will change: merging leaves the issue open until the release closes it. The board cannot see a `Refs` link, so move the issue's card by hand: In review when this pull request opens, Merged when it merges.

Label this pull request (bug, enhancement, song-request, documentation, process or dependencies) so the release notes can group it.

## Definition of Done

- [ ] CI is green (lint, tests, chart validation, build).
- [ ] If a visitor can see the change: checked at 360×640 as in `docs/probes/one-screen-check.md`. Otherwise: no visible change.
- [ ] No network calls, and no lyrics or melody.
- [ ] Docs and decision records are updated where this affects them.

## AI assistance

- AI-assisted: yes or no, and which parts.
- Reviewed by:
