# Roadmap

Where the project is going, as outcomes and in order, with no dates: releases happen on
demand, so a date would be a promise nobody could keep. It is revisited at each release,
and what moves or drops is changed here in that release's pull request.

The measures that tell us whether it is working are in the [charter](charter.md). The
work itself is on [the board](https://github.com/users/pmconnolly80/projects/1), and each
item below is an outcome that one or more issues deliver.

## Now

**A player is never fooled by the screen on a phone at the jam.** Remove the rough edges
a player meets:

- The browser bar staying dark when the page is in light mode
  ([#8](https://github.com/pmconnolly80/bluegrass-songbook/issues/8)).
- The key a player picks on a song opened from the Songbook being lost when they move
  to the next song ([#9](https://github.com/pmconnolly80/bluegrass-songbook/issues/9)).

**The week's list is already in the app when a player opens it.** The maintainer sets it
once the leader has posted, and players do nothing:

- The Setlist screen showing the jam's list, read-only, set with `npm run setlist`
  ([#53](https://github.com/pmconnolly80/bluegrass-songbook/issues/53)).

## Next

**Adding a chart and installing the app are easy.**

- A helper that does the three steps of adding a chart, so a chart writer cannot miss one
  ([#15](https://github.com/pmconnolly80/bluegrass-songbook/issues/15)).
- A home-screen icon and manifest, so the songbook installs like an app and opens from the
  phone's home screen ([#14](https://github.com/pmconnolly80/bluegrass-songbook/issues/14)).

## Later

**What the jam and any builders ask for, once the above is done.** There is deliberately
no more detail than that. The songbook is meant to adapt, so the list grows from what
the jam leader and the players say in the group chat, and from what anyone who builds on
it needs, as long as it stays inside the guardrails in the [charter](charter.md). A new
idea becomes an issue first, and moves up here only when it has been chosen.
