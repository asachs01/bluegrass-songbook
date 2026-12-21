# 0007 Date-tagged releases

Status: Accepted
Date recorded: 2026-12-20
Carried by: [PR #3](https://github.com/pmconnolly80/bluegrass-songbook/pull/3), which added the release checklist and notes

## Context

Releases happen on demand, with no calendar, and a release means the live site changed.
Each one needs a name that a person can find in the release list and in the release record.

## Decision

A release is tagged with its date, `YYYY.MM.DD` (for example `2026.12.21`). A second
release on the same day adds `.2`. Documentation-only, process-only and CI-only merges are
not releases and get no tag.

## Consequences

- The tag says when the site changed, which is what a player or the maintainer asks.
- Nothing in a tag says how big a change was. The generated release notes, grouped by
  label, carry that.
- Semantic versions (`1.4.0`) were the alternative. They exist to tell the users of a
  library what may break for them, and this app has no such users: it is a page, not a
  dependency.

## Revisit when

Something else starts to depend on the songbook as a package or an interface, so that "what
might break for me" becomes a real question.
