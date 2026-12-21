# 0011 AI assistance is disclosed per change

Status: Accepted
Date recorded: 2026-12-20
Carried by: [PR #3](https://github.com/pmconnolly80/bluegrass-songbook/pull/3), which added the pull-request template

## Context

The project is built with an AI coding assistant, and the maintainer reviews and approves
the work. Because the repository is public and its purpose includes showing how a project
is run, saying so openly is more honest and more useful than leaving it implied.

## Decision

State it, per change and in the open. The pull-request template has two lines, "AI-assisted"
(yes or no, and which parts) and "Reviewed by". The maintainer approves every merge and
every deploy, and commits made with the assistant end with a co-author line.

## Consequences

- Each pull request shows how it was made and who checked it, instead of one general
  statement that goes stale.
- Whoever opens a pull request fills in two more lines. That is cheap, and it is the
  record.
- The [charter](../charter.md) says the same thing at project level.

## Revisit when

The arrangement changes, for example a second reviewer joins, or the assistant is no longer
used.
