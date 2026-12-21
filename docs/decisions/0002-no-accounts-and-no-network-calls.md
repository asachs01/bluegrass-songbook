# 0002 No accounts and no network calls

Status: Accepted
Date recorded: 2026-12-20
Carried by: [PR #1](https://github.com/pmconnolly80/bluegrass-songbook/pull/1), which enforced it

## Context

The page's job is to show chords. Everything it needs is in the page, and the only things
it remembers (the setlist, a capo choice per key, light or dark) are the player's own.
Players use it at a jam, often on weak signal, and should not have to trust it with
anything. The promise "it sends nothing anywhere" was true by construction but not checked.

## Decision

No accounts, no cookies, no analytics, no third-party scripts, and no network calls from
the page. The promise is enforced rather than hoped for: the Content-Security-Policy in
`vercel.json` blocks the usual ways a page sends data out (`connect-src 'none'`,
`form-action 'none'` and the rest), and `scripts/securityHeaders.test.ts` fails CI if it
is loosened.

## Consequences

- There is nothing to breach, sign in to, or delete. Once the page has loaded it needs no connection.
- No syncing of a setlist between devices, and no usage numbers. Success is therefore
  measured by asking the jam, not by counting (see the [charter](../charter.md)).
- A feature that needs the network cannot be added by changing code alone: it also has to
  change the policy and this record, so the change is visible.

## Revisit when

A feature the jam asks for genuinely cannot work without the network. Decide it openly,
weigh the privacy cost, and change the policy, its test and this record together.
