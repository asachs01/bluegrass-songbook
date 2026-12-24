# How we work

One maintainer, and a flow that would work for a few more people. It is a board and a
set of templates, not meetings: the board is the standup.

## The flow

`Backlog → Ready → In progress → In review → Merged → Released`

| Column | Means |
| --- | --- |
| Backlog | Raised, not yet ready to start |
| Ready | Meets the Definition of Ready below |
| In progress | Being worked on, on a branch |
| In review | A pull request is open and CI is running or green |
| Merged | In `main` but **not live**: a merge does not deploy |
| Released | Live on the site, or there was nothing to deploy |

Keep work in progress low: finish what is open before starting more.

## Where work comes from

- The issue forms: an idea or task, a bug or test report, a song request. Each asks
  why, the acceptance criteria and a guardrail check. Blank issues are off.
- The jam. Players and the jam leader mostly speak up in the group chat. The maintainer
  files what they say as an issue on their behalf, labelled `from-the-jam`, with no
  usernames and no message text.
- A security problem never goes in an issue: use the private form in [SECURITY.md](../SECURITY.md).

## Definition of Ready

An issue moves from Backlog to Ready when it has a reason (why), acceptance criteria, a
size label, and no open question about the guardrails: chords only (no lyrics or melody),
no accounts, no network calls. Split anything sized `size:L`.

## Definition of Done

The checklist in the pull-request template: CI green; the phone check at 360×640 for
anything a visitor can see; no network calls, lyrics or melody; docs and decision records
updated where affected. The pull request also says whether AI helped and who reviewed it.

## Closes and Refs

- `Closes #n`: nothing needs deploying (documentation, process or CI only). Merging closes
  the issue and its card moves to Released.
- `Refs #n`: the live site will change. Merging leaves the issue open until the release
  closes it. GitHub does not link a pull request to an issue through `Refs`, and pull
  requests are not on the board, so nothing moves the card by itself: the maintainer moves
  it by hand, to In review when the pull request opens and to Merged when it merges. The
  release then closes the issue and the board moves the card to Released. The issue
  stays open until the release, so Merged always means "in `main`, not live".

## Releases

A release means the live site changed. Documentation-only, process-only and CI-only merges
are not releases: no tag, no record. Releases happen when something is worth shipping, not
on a calendar. Deploys are manual, because the Vercel project is not connected to Git.

Open the Release checklist form and work down it. The tag is the date, `YYYY.MM.DD`, with
`.2` for a second release the same day. It covers CI, the tag and the GitHub Release (with
generated notes), the deploy, checking the live headers and page, the phone check, closing
the delivered issues, and writing `docs/releases/<tag>.md`.

After each release, by hand from `gh` and git: a snapshot (lead time of the pull request,
merge to live, releases to date, CI pass rate, open risks) and a five-line retro (shipped, went well, did
not, change, measure). A script is worth writing at the third release, not before.

## The weekly list

Each week, once the leader posts, the maintainer runs `pbpaste | npm run setlist -- --date
YYYY-MM-DD`, alone or with the assistant ([decision 0012](decisions/0012-the-weeks-list-ships-with-the-app.md)).
Check the printed songs, assumed keys, lines read as talk and any warning about the date against the post, then
a pull request, CI, and the merge and release at the maintainer's word. No release record is needed.

## Labels

| Label | Use |
| --- | --- |
| `bug` | Something is not working |
| `enhancement` | A new feature or request |
| `song-request` | A chart someone would like added |
| `documentation` | Documentation changes |
| `process` | How the project is run: templates, board, working agreements |
| `dependencies` | Dependency updates |
| `release` | A release checklist |
| `from-the-jam` | Raised by the jam, filed by the maintainer on their behalf |
| `size:S` | About an hour or less |
| `size:M` | An afternoon |
| `size:L` | More than a day; consider splitting |
