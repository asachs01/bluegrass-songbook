# Agile project framework and project notes — design

Date: 2026-12-20
Status: **approved by the owner on 2026-12-20**, after a builder read-through.
The owner then answered the five open questions one by one (see "The owner's
answers"): three as proposed, one changed (costs are not published at all), and
one first unsure (outside input) and then confirmed after the owner read the
wording, with a request that the project stay adaptable.
Nothing in this document has been built yet.

## Why this exists

The Bluegrass Songbook is a small, finished-feeling product (50 chord charts,
a capo helper, a setlist) that is live, public, and has CI, branch protection
and security hardening. What it does not have is a visible way of being
*managed*: where the work is, why it was chosen, what shipped when, what could
go wrong, and what was learned.

The owner wants the project run, and seen to be run, the way a professional
technical project manager would run it, with an agile way of working built
into how changes are made, not described in a document nobody follows.

**Who it is for.** The owner said plainly that nobody else may ever join: "there
could be no one." The framework is therefore not a volunteer-recruitment kit. It is
**evidence of professional practice**, and it must also work unchanged if one,
three or ten people did turn up. Anyone who opens the repository (a hiring
manager, a peer, a jam member who is curious) should be able to see how the
project is run without asking.

**What "ingrained" means here.** The way of working is enforced by the places
work passes through (issue forms, the pull-request template, the board, CI,
the release checklist), so doing the work *is* following the process.

**What the project is used by.** A weekly bluegrass jam. Feedback arrives in the
jam's group chat, not on GitHub. Releases are **on demand**: there is no
calendar, and nobody can say when a change involving more than the owner will
land.

## Goals

1. A stranger can answer, in about five minutes and without asking anyone:
   what the project is, where it is going, what its risks are, how work flows,
   and what shipped last.
2. A stranger can trace one item from a request to a live release in about
   five clicks (roadmap item → issue → pull request → release → release record).
   This is fully true from the first real release onward. Until then, the
   baseline record for the security release shows the pull-request-to-release
   half (that work began in conversation, not in an issue, and the record says
   so rather than inventing an issue after the fact).
3. Every claim the framework makes is backed by something checkable in the
   repository: a template that enforces it, a check that runs, a record that
   exists.
4. The framework is **proportionate**. Each document fits on a page. Process
   that a one-person, on-demand project does not need is left out, and that
   choice is itself written down.
5. The framework scales up without rework: the same templates and board serve
   the owner alone or a small group.

## Non-goals and anti-goals

Non-goals (reasonable, but not this work):

- Recruiting contributors, running a community, or building a contributor
  funnel.
- Changing the app, the charts, the hosting or the licence.
- Analytics or telemetry in the app. The app makes no network calls by design
  and enforces it; that does not change.

Anti-goals (would make this a failure even if every file exists):

- **Process theatre.** Ceremonies, boards or documents kept up to look busy.
  Any document unused by the next release is deleted, and the deletion is
  recorded.
- **Implying a team that does not exist.** The project has one maintainer and
  stakeholders (the jam leader and jam players). It says so.
- **Claims without evidence.** No metric without a source; with only a handful
  of releases, show the raw numbers and say the sample is small.
- **Vanity metrics.** No story points, burn-down charts or velocity.
- **Copying private material.** See the public/private wall below.
- **Anything that breaks a product guardrail** (chords only, no lyrics or
  melody, no accounts, no network calls from the page).

## Constraints

- **Public repository.** Everything written is public. Third parties are
  referred to by role ("the jam leader"), never by name, and no jam member's
  username or message text goes into an issue.
- **The public/private wall.** The owner keeps other, private work elsewhere.
  Nothing from it may appear here: no feature names, repository or path
  names, backlog items or numbering. Every document is
  written fresh for this project. The owner keeps a private word-list and
  runs it over the tree before anything is published (method described in
  `docs/probes/insulation-check.md`); the builder never sees that list, so
  **the owner runs it on each branch before it merges.** The check covers the
  tracked files, the commit messages on the branch and the pull-request text.
  Issue bodies, label names and board titles are public too but are not in
  the tree, so they are **staged as files in the branch first** (the seed
  backlog as one reviewed file), checked with everything else, and only then
  created from those exact files. *(Author's call.)*
- **No email address or other personal contact detail in any public file.**
  Contact paths are GitHub's own: issues, and the private "Report a
  vulnerability" form.
- **Branch protection.** `main` accepts changes only through a pull request
  with the `check` CI job passing, for admins too. Every framework file reaches
  `main` this way. That is also useful: the framework's own build is the first
  worked example of its flow.
- **`docs/` is not deployed.** `.vercelignore` excludes it, so documents never
  change the live site.
- **Deploys are manual.** The Vercel project is not connected to Git. A merge
  to `main` does not change the live site; a person runs
  `vercel deploy --prod`. "Merged" and "live" are different states and the
  framework must show both.
- **Free tier.** GitHub (public repo, Issues, Projects) and Vercel as they are.
  No paid tools, no new third-party services.
- **Licence.** PolyForm Noncommercial 1.0.0; templates and docs fall under it.
- **GitHub CLI scope and the board.** Creating a Projects (v2) board from the
  command line needs the `project` scope, which the owner's `gh` login lacks (`gh auth refresh -s project`, an interactive
  browser step only the owner can do). The board's built-in workflows (the rules
  that move cards) are, to the author's knowledge, set only in the web interface
  whichever way the board was created; the builder verifies this first. So board
  setup is a short **live session with the owner**, guided step by step, not
  something done unattended. The templates and documents refer to the column
  names, which this design fixes, so they do not wait for the board to exist.
- **The work is done with AI assistance** (Claude Code), with the owner
  approving each outward-facing step. See "Decisions" below.

## Approaches considered

All three are the way *work is managed*; none touches the app.

**A. Kanban on GitHub, releases on demand (chosen).**
One board, columns for each state a change passes through, work-in-progress
kept low, a release whenever something is worth shipping. Matches how the
project actually runs (irregular, one person, no calendar). Cheap, reversible,
and every artefact is something GitHub already shows publicly. Trade-off: it
shows flow and judgement but not planning rhythm, so the roadmap and risk
register carry the "planning" evidence.

**B. Two-week Scrum on GitHub.**
Sprints, planning, review, retro on a calendar. Looks the most "agile" on paper.
Rejected: it would be performed with one participant on a schedule nobody
holds the project to, and an empty sprint cadence reads as process theatre,
which is the specific failure the owner wants to avoid.

**C. Chat-led.**
Keep the jam's group chat as the backlog and decision place. Matches where
feedback already arrives. Rejected as the system of record: it is not public,
not searchable by a stranger, and leaves no trail from request to release.
It is kept as an **intake channel** (see Intake).

The owner said "I don't know" when asked to choose, and handed the choice over.
**A is the author's call.** It is low-stakes and reversible; the templates and
documents work under B if the owner ever wants it.

## The design

### 1. How work flows (approved by the owner)

Board columns, in order:

`Backlog → Ready → In progress → In review → Merged → Released`

- **Intake.** Three issue forms with required fields: *idea / task*, *bug or
  test report*, *song request*. Each asks **why**, **acceptance criteria** and a
  **guardrail check** (does this break chords-only, no-network, no-accounts?).
  Blank issues are switched off, and the chooser links to the private
  vulnerability form for security reports.
- **Definition of Ready** (to leave Backlog for Ready): a reason (why), acceptance
  criteria, a rough size (S, M or L) and no unanswered guardrail question.
- **Definition of Done** (a pull-request checklist, in the template): CI green;
  for any change a visitor can see, the 360×640 phone check from
  `docs/probes/` done; no network calls and no lyrics or melody; docs and
  decision records updated if the change affects them.
- **Release on demand.** A release means **the live site changed**. It is a
  deliberate act when something is worth shipping: tag the merge commit by date
  (`2026.12.21`; a second release that day adds `.2`), generate release notes
  from merged pull requests, deploy, verify. A **release checklist** (also an
  issue form) covers: CI green on `main`, deploy, confirm headers and the page on
  the live address (`curl -I`), phone test, close the issues the release
  delivered (which moves them to *Released*), write the release record.
  Documentation-only, process-only and CI-only merges change nothing a visitor
  receives, so they are **not releases**: no tag, no record. Their cards go
  straight to *Released* on merge (see the next point).
- **How a card reaches Released, with no secret and no new Action.** A pull
  request says `Closes #n` when nothing needs deploying, so the merge closes the
  issue and the board's built-in "item closed" rule moves the card to *Released*.
  It says `Refs #n` when the live site will change: the merge leaves the issue open,
  in *Merged*, until the release checklist closes it. The pull-request template
  carries this instruction. This keeps "merged" and "live" visibly different.
  GitHub's built-in "pull request merged" rule sets the status of the merged pull
  request's own card, not of the issue it references, so whether the issue's card
  moves by rule or by the maintainer's hand is settled when the board is set up
  and verified then. *(Author's call, replacing an earlier assumption that
  automation alone would do it; corrected after the phase 1 review.)*
- **Nothing needs a meeting.** The board is the standup.
- **Per release:** a one-page snapshot (lead time, releases to date, CI pass
  rate, open risks) and a five-line retrospective, in `docs/releases/`.

### 2. The evidence layer in `docs/` (approved by the owner)

| File | What it is |
| --- | --- |
| `docs/README.md` | The five-minute tour: one link to each of the below, in reading order. |
| `charter.md` | Why the project exists, goals, non-goals and guardrails, how success is measured, constraints, roles, running costs. |
| `how-we-work.md` | The flow in section 1 on one page: columns, Ready, Done, release steps, labels. *(Added by the author: section 1 needs a home that is not the charter.)* |
| `roadmap.md` | Now / Next / Later, written as outcomes with no dates. |
| `decisions/NNNN-title.md` | One short record per decision (context, decision, consequences, status), each linked to the pull request that carried it. |
| `risks.md` | A register: risk, likelihood, impact, mitigation, owner, status. |
| `suppliers.md` | GitHub, Vercel, the domain registrar: what each does, what breaks if it goes away, how to move. |
| `releases/<tag>.md` | Snapshot plus five-line retro per release. |
| `notes/` | Dated working notes, including what jam feedback said. |
| `case-study.md` | Written last: the project told as a managed delivery, citing the above. |

Rules: each page is under one page; seeded with real material, not
placeholders; third parties by role; running costs get a line each.

### 3. Intake from the jam

Jam members use the group chat. The maintainer turns feedback and requests into
issues **on their behalf**, marked "from the jam", with no usernames or message
text. This is the real channel and the docs say so. The roadmap and notes record
what the jam asked for and what was done about it.

### 4. Roles (stated honestly)

- **Maintainer** (the owner): sets direction, approves every merge and release.
  Currently the only one.
- **Stakeholders**: the jam leader (who calls the key for each song) and the jam
  players (who use it). Consulted informally in the group chat.
- **Contributors**: none yet. If any come, there are three kinds the templates
  already serve: chart-writing musicians (song-request form, chart rules in the
  README), phone testers (bug/test form, phone check), and developers (the
  flow above).
- **AI assistance**: the project is built with an AI coding assistant. The
  maintainer approves every merge and every deploy. The pull-request template
  carries an "AI-assisted?" line and a "reviewed by" line, so the arrangement is
  visible per change rather than hidden or implied. *(Author's assumption,
  uncontradicted; see "Open questions for the owner".)*

### 5. Seed content (all written fresh, public-safe)

**Decisions to record first** (each from what the repository already shows):
chords only, no lyrics or melody (copyright); no accounts and no network calls,
enforced by the Content-Security-Policy and tests; hash routes and static
hosting; manual deploys on a Vercel project not connected to Git; branch
protection with no required approvals but CI required; the noncommercial
licence; date-tagged releases; Kanban with on-demand releases (this design); no
frame protection headers (a recorded owner decision, already in
`scripts/hosting.test.ts`).

**Risks to register:** copyright exposure in charts; takeover of the GitHub or
Vercel account; compromised dependency or action (mitigated: pinned actions,
Dependabot cooldown); one-person dependency; host lock-in; a manual deploy
done wrongly (mitigated: release checklist); a stricter CSP breaking a deploy
(mitigated: tests); contributor friction; process overhead outgrowing the project.

**Suppliers:** GitHub, Vercel, the domain registrar. Costs: GitHub is on its
free tier; hosting and the domain are the maintainer's personal arrangements
and are not published (see "The owner's answers").

**Seed backlog** (a dozen issues, each through the new forms): README
"Contributions" line and a short `CONTRIBUTING.md`; review Dependabot's open
pull request for `@types/node` (a major-version bump); a favicon chosen by the
owner; Prev/Next buttons that look enabled when disabled; `theme-color` stays
dark in light mode; the key picked in the Songbook is not kept; no sync between
open tabs; accent backgrounds outside the contrast check; a pasted lowercase
word after a hyphen read as a key; the paste parser is slow on a very long run
of spaces; the home-screen icon and manifest; an `npm run new-chart` helper for
the three-step chart intake. Each is a real, known rough edge of this project,
restated in public words.

**Roadmap and success measures: the author's draft, awaiting the owner.** The
project has no analytics by design, so success is measured by what can be
checked or asked, not counted:

- *Success measures:* the jam leader and players use it at the jam and say so
  (qualitative, recorded in `notes/`); every chart passes validation and the
  one-screen phone check; CI is green on `main` and no guardrail regresses; a
  change can go from merged to live and verified in one sitting.
- *Now:* remove the rough edges a player meets on a phone at the jam (disabled
  buttons that look enabled, the dark browser bar in light mode, the key not
  kept). *Next:* make adding a chart and installing the app easier (a
  new-chart helper, the home-screen icon and manifest). *Later:* things the
  jam asks for once the above is done, stated as outcomes and revisited at each
  release; deliberately no more detail than that.
- This draws only on this project's known rough edges and stated purpose; it
  invents no product direction beyond that. The owner confirms or corrects it.

**Outside input, the stance to document** *(author's proposal, awaiting the
owner)*: issues and song requests are welcome; pull requests are welcome but
not solicited, with no promised response time; a chart must be chords only (no
lyrics or melody) and the contributor's own arrangement; anyone opening a pull
request agrees their contribution is under the project's licence. This is what
`CONTRIBUTING.md` and the README "Contributions" line would say. No code of
conduct is added in this work: it needs a private contact path and there is no
one to apply it to; the decision and the trigger for revisiting it (the first
outside contributor) go in the decision log.

### 6. How the process enforces itself

- Issue forms and the pull-request template make the fields required.
- The board's built-in automations move cards on open, merge and close.
- `.github/release.yml` groups generated release notes by label.
- CI already gates every merge. The builder should consider **guard tests** in the
  repository's existing style (`scripts/*.test.ts`) that fail if the process
  files drift: every issue form has its required fields, the pull-request
  template keeps the Definition of Done items, every decision record has a
  status and date, every release record has its five lines. This is the
  strongest way to show the process is enforced rather than claimed.
  *(Author's call: recommended, builder to size it.)*

## Phasing

1. **Foundation**: working agreements and `how-we-work.md`; issue forms, chooser
   config, pull-request template; labels; the board and its automations;
   `release.yml`; minimal `CONTRIBUTING.md`; README Contributions wording.
2. **Seed**: charter; decisions; risks; suppliers; roadmap; docs index; the
   **baseline release record**; the seed backlog as one staged file, then its
   issues on the board. This phase's changes go through the flow built in
   phase 1.

**This design's build ends after phase 2.** It contains no app change, so it
produces no release of its own, and it does not wait on one. Two follow-on steps
start only when the owner picks a real item from the board:

3. **First real release** (follow-on): the owner chooses a small item from
   *Ready* (the author would suggest the Prev/Next buttons that look enabled
   when disabled, because it is small, visible and exercises the phone check).
   It goes through the whole flow, out as a release with a record, and is the
   first complete request-to-release trace.
4. **Case study** (follow-on): written after that release, so it cites
   evidence instead of intentions. Phase 2 may leave a one-paragraph stub
   marked "to be written after the first release".

**The baseline release record.** The security-hardening change was merged as
pull request #1 (merge commit `a394469`) and deployed from `main` on
2026-12-20. The record is labelled *reconstructed from git, CI and deploy
history*. Before tagging, the builder confirms which commit the live deployment
came from by reading the Vercel deployment list (a read-only command). The
site was live before this git history began (the history starts with a single
initial commit the same day), and that earlier launch is not reconstructed; the
record says only that it exists. Tagging and the first GitHub Release are
pushes to the public repository and need the owner's go-ahead at the time.

Size: no application code. About fifteen Markdown and YAML files, a label set, a
board and about a dozen issues; likely three pull requests. The owner approves
the seed backlog **as one batch** (reading it as a single file) before any issue
or board is created, because those are public the moment they exist.

## What each choice is, and who made it

**Decided by the owner**
- The purpose: evidence of professional technical project management, not
  recruitment; it may have no helpers.
- The way of working must be ingrained in how the project is managed.
- Releases are on demand, not calendar-based.
- All three helper kinds (chart writers, phone testers, developers) may come, if
  any do.
- Approved: the flow in section 1 and the documents in section 2.
- Delegated the choice among approaches (A, B, C) to the author.

**The author's calls** (change any of them)
- Approach A, Kanban.
- Date-based release tags; `.2` for a second release in a day.
- Intake is the maintainer filing issues on behalf of the jam, no names.
- Process-only and docs-only changes count as *Released* on merge (nothing to
  deploy); changes to the deployed site wait for a release.
- Keep manual deploys; record connecting Vercel to Git as a revisit item, not a
  change now.
- The board is public.
- A reconstructed baseline record for the already-shipped security release,
  labelled as reconstructed.
- Adding `how-we-work.md`.
- Guard tests for the process files (recommended, optional).
- Role names, not personal names, for the jam leader and players.
- Showing AI assistance openly per change.

## Left to the builder

Wording of every template, the label set and colours, board views and field
names, how each page is laid out, whether the release snapshot is a small script
or filled by hand from `gh` and git (if a script, it lives in `scripts/`, adds no
dependency and is never part of the shipped app), and the exact shape of the
guard tests.

## The owner's answers

Put to the owner in one message after the builder check. The owner's replies,
in the owner's words where quoted:

1. **Roadmap and success measures:** "i agree." As drafted in section 5. They
   stay marked as a draft the owner can edit at any time; the roadmap is
   revisited at each release.
2. **Outside input:** first "not sure", then, after reading `CONTRIBUTING.md`,
   "i am alright with it", adding that the project should be **adaptable**: adding
   to its functionality and usability is "fair game", with "no reservations going
   where our users and builders take us". So the stance stands (issues, ideas and
   song requests welcome; pull requests welcome but not solicited; no promised
   reply time; chords only; contributions under the project's licence), and
   `CONTRIBUTING.md` now says the songbook is meant to adapt, with the guardrails
   (no lyrics or melody, no accounts, no network calls) as the one place a
   conversation comes first. The direction is not fixed by the author: the roadmap's
   "Later" is whatever the jam and any builders ask for.
3. **AI assistance:** "yes." Stated openly in the public repository, as
   designed.
4. **Costs:** the owner keeps cost personal and does not want others involved in
   it. **Nothing about cost is published, and no figure or plan is stated.** The
   charter's running-costs section says only that none is charged to the project
   and that hosting and the domain are the maintainer's personal arrangements.
   This replaces the earlier plan to ask for the hosting plan; nothing is left
   "to be confirmed" about cost.
5. **Board setup:** "ok." A live, guided session with the owner; the seed backlog
   is approved once, as a single file, before any issue is created. The date of
   that session is not fixed and is agreed when phase 1 is done.

## Settled by the builder check (author's calls, listed for the owner to check)

- A release means the live site changed; docs-only, process-only and CI-only
  merges are not releases and get no tag or record. This design's own build
  therefore produces no release, and the first real release is a follow-on.
- Cards reach *Released* through `Closes #n` (nothing to deploy) versus `Refs #n`
  (the release closes the issue); no Action and no repository secret.
- Public text outside the tree (issues, labels, board titles) is staged as files
  and checked before it is created; the owner's check also covers commit
  messages and pull-request text.
- The baseline record is for the security release only, confirmed from the
  deployment list before tagging, and says the earlier launch is not
  reconstructed.
- No code of conduct in this work; revisit at the first outside contributor.
- The stakeholder wording ("consulted informally in the group chat") is drafted
  from how the project is actually used; the owner corrects it on read-through.
