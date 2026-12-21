# 0006 Noncommercial licence

Status: Accepted
Date recorded: 2026-12-20
Carried by: [commit `1d72eea`](https://github.com/pmconnolly80/bluegrass-songbook/commit/1d72eea), the first commit

## Context

The code and the charts are public so a jam, or a player who wants their own copy, can use
and change them. The project is not a commercial product, and the charts are arrangements
of other people's songs, which the project does not want sold.

## Decision

The project is under the PolyForm Noncommercial License 1.0.0. Use, change and share for
personal and other noncommercial purposes are allowed; selling or commercial use is not.
`LICENSE` holds the text and is the only thing that counts. `scripts/licence.test.ts`
checks that the text is the official one, byte for byte.

## Consequences

- It is source-available, not open source in the sense the Open Source Initiative defines.
  The README says so plainly.
- Anyone who sends a pull request is asked to accept that it falls under the same licence
  (see [CONTRIBUTING.md](../../CONTRIBUTING.md)).
- A permissive licence such as MIT would have allowed commercial reuse of the charts, which
  the project does not want.

## Revisit when

Someone asks for a commercial use, or a contributor needs different terms. Either is a
conversation with the maintainer first.
