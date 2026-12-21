# 0005 Branch protection on main

Status: Accepted
Date recorded: 2026-12-20
Carried by: Repository settings, set on 2026-12-20

## Context

The repository is public, and `main` is what gets deployed. A direct push, a force-push or
a skipped check could put a broken or unsafe change one command from the live site.

## Decision

`main` accepts changes only through a pull request, and the `check` CI job (lint, tests,
chart validation, a check that the chart manifest is current, and the build) must pass.
The rule applies to administrators too, and force-pushes and deletion of `main` are
refused. No approving review is required.

## Consequences

- Every change, including this framework's own, goes branch, pull request, green check,
  merge. The framework's build is therefore the first worked example of its flow.
- The maintainer cannot skip CI in a hurry. That is the point.
- No approval is required because a single maintainer cannot approve their own pull
  request. The pull-request template records who reviewed instead, and each change names
  whether it was AI-assisted (see [0011](0011-ai-assistance-is-disclosed-per-change.md)).

## Revisit when

A second maintainer exists: then require one approving review.
