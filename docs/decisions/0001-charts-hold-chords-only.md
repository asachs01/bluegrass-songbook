# 0001 Charts hold chords only

Status: Accepted
Date recorded: 2026-12-20
Carried by: [commit `1d72eea`](https://github.com/pmconnolly80/bluegrass-songbook/commit/1d72eea), the first commit

## Context

The songbook is for a bluegrass jam. The songs people play are, for the most part, other
people's work, and their words and melodies are protected by copyright. The chords of a
song are what a player needs at a glance, and a chord chart written in numbers is the
project's own arrangement.

## Decision

A chart holds chords and section labels only: no lyrics and no melody. The chart format
(`src/lib/charts/chartSchema.ts`) is strict, so a file carrying a `lyrics` or `melody`
field, or any other field it does not know, is rejected by validation and by CI.

## Consequences

- Words cannot reach the site by accident, and the guardrail does not rely on anyone
  remembering it.
- A player who wants the words needs another source. That is the intended trade.
- Song requests are for chords only, and the song-request form asks the requester to say
  so. See [CONTRIBUTING.md](../../CONTRIBUTING.md).

## Revisit when

Someone who holds the rights to a song gives written permission to include its words.
Until then, never.
