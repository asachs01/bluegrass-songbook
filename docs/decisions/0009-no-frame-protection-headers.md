# 0009 No frame-protection headers

Status: Accepted
Date recorded: 2026-12-20
Carried by: [commit `1d72eea`](https://github.com/pmconnolly80/bluegrass-songbook/commit/1d72eea), kept when [PR #1](https://github.com/pmconnolly80/bluegrass-songbook/pull/1) added the security headers

## Context

Most security header sets forbid other sites from showing a page inside a frame, to stop
clickjacking, which is tricking a visitor into clicking something hidden under a page they
trust. The songbook might one day be shown inside another site, and the owner wants that
to stay possible.

## Decision

The site sets no `X-Frame-Options` header and the Content-Security-Policy has no
`frame-ancestors`. This is a deliberate owner decision, and `scripts/hosting.test.ts`
records it in the test "sets no frame header", so a later hardening pass does not add one
without noticing.

## Consequences

- Another site can embed the songbook.
- The clickjacking risk is small here: there are no accounts and no actions that change
  anything beyond the visitor's own setlist in their own browser.
- It is a conscious gap in an otherwise strict policy, written down so nobody has to
  rediscover why.

## Revisit when

Embedding is abused, or the app gains an action whose misuse by a hidden click would
matter. Changing it means changing that test and this record together.
