# Kickoff: why this project has a framework

A working note, written on the day the way of working was set up. It records why, so
that nobody has to guess.

## Why it exists

The Bluegrass Songbook is small, finished-feeling and live: fifty chord charts, a capo
helper and a setlist, used by a weekly jam. It already had security hardening, CI and
branch protection. What it did not have was a visible way of being *managed*: where the
work is, why it was chosen, what shipped when, what could go wrong, and what was learned.

The maintainer was plain that nobody else may ever join the project. So this is not a
kit for recruiting volunteers. It is **evidence of professional practice**: the project
run, and seen to be run, the way a technical project manager would run it. It also has to
work unchanged if one, three or ten people did turn up, so the same templates and board
serve either case.

## What "ingrained" means

The way of working is built into the places the work passes through, so doing the work is
following the process. The issue forms make the reason and the acceptance criteria
required. The pull-request template carries the Definition of Done. CI is the gate, and
branch protection stops anyone skipping it. The release checklist makes a deploy a
deliberate, checked step. Tests fail if a template, a label or a document drifts away
from what the process says.

## What was chosen

A Kanban board with releases on demand, because the project is irregular, has one
maintainer and has no calendar. Scrum would have been performed on a schedule nobody holds
the project to, which is process theatre. The reasoning, with the alternatives, is in
[decision 0008](../decisions/0008-kanban-with-on-demand-releases.md).

## What was left out

Story points, burn-down charts and velocity: with a handful of releases they would be
vanity metrics. A code of conduct: there is no private contact path yet and nobody to apply
it to ([decision 0010](../decisions/0010-no-code-of-conduct-yet.md)). Ceremonies: the board
is the standup.

## Where to read more

The full design, with the approaches considered and the questions the maintainer answered,
is [the design document](../superpowers/specs/2026-12-20-agile-framework-design.md). The
flow on one page is [how we work](../how-we-work.md).
