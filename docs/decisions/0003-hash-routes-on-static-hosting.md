# 0003 Hash routes on static hosting

Status: Accepted
Date recorded: 2026-12-20
Carried by: [commit `1d72eea`](https://github.com/pmconnolly80/bluegrass-songbook/commit/1d72eea), the first commit

## Context

The songbook is a single-page app with a few screens: the songbook, the setlist and a
song. It needs links a player can send to a friend, and it should be easy to host
anywhere, including by someone who takes a copy for themselves.

## Decision

Screens are addressed with the part of the URL after `#` (`#/songbook`, `#/setlist`, a song
by its slug), and the build is a plain static folder, `dist/`, with relative paths.

## Consequences

- The folder works from the root of a site or from any folder inside one, with no
  rewrite rules and no server. Moving host is a copy, not a migration.
- The second address, `setlist.`, can simply redirect to the Setlist screen.
- URLs carry a `#`, and individual screens are not separate pages for search engines. For
  a tool used at a jam that costs nothing.
- The routing code is small and tested (`src/lib/route.ts`).

## Revisit when

A screen needs to be found by a search engine, or a host cannot serve the static folder.
