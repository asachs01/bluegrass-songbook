# 0004 Deploys stay manual

Status: Accepted
Date recorded: 2026-12-20
Carried by: [commit `1d72eea`](https://github.com/pmconnolly80/bluegrass-songbook/commit/1d72eea), deployed by hand the same day, and [PR #1](https://github.com/pmconnolly80/bluegrass-songbook/pull/1), the first change released through this flow (the setting itself is the Vercel project's)

## Context

The Vercel project that serves the site is not connected to Git, so a merge to `main`
does not change the live site. A person runs `vercel deploy --prod` from a checkout. The
repository also holds documents and process files that a visitor never receives, and
those merges should not touch the live site at all.

## Decision

Keep deploys manual and deliberate. "Merged" and "live" are different states and the
board shows both: a change sits in Merged until it has been deployed and checked, then
moves to Released. The release checklist covers the deploy and what to verify after it.

## Consequences

- A merge can never put an unchecked change in front of the jam.
- A release is one more step than a merge, and it takes the maintainer's hands. With one
  maintainer that is cheap; with a second person it needs agreeing who deploys.
- The live site can fall behind `main`. The release record says what the live site held.

## Revisit when

Releases become frequent enough that the manual step is the bottleneck, or a second
person deploys. Connecting the project to Git would make every merge to the production
branch live, so it would need the board and the release checklist to change with it.
