# 0012 The week's list ships with the app

Status: Accepted
Date recorded: 2026-12-23
Carried by: [issue #53](https://github.com/pmconnolly80/bluegrass-songbook/issues/53), delivered by [pull request #54](https://github.com/pmconnolly80/bluegrass-songbook/pull/54)

## Context

Each week the jam leader posts the songs and keys in the group chat. The first design asked
every player to copy that post into the app. After the jam looked at the app, the maintainer
chose the opposite: the list should simply be there when a player opens it, and players do
nothing. The page cannot fetch a list, because it makes no network calls
([0002](0002-no-accounts-and-no-network-calls.md)), and deploys are manual
([0004](0004-deploys-stay-manual.md)).

## Decision

The maintainer sets the week's list once the leader has posted it. The list is a content
file, `content/setlist.json`, shipped with the app the way the charts are, and the Setlist
screen shows it read-only under the jam's date, with no search box. A song opened from the
Songbook or the full song list never joins it. `npm run setlist` writes the file from the post, and a CI check keeps a bad file from
merging.

Each update is a list-only release: a pull request, a date tag as
[0007](0007-date-tagged-releases.md) requires, a GitHub Release, the manual deploy and the
live check. It gets no release record and retro; the history of the file is its record.
Deploys stay manual even weekly.

## Consequences

- The list is live only when the maintainer has released it. Until then phones show the
  last one, and the jam's date on the screen says so.
- A tab left open since last week keeps showing last week's list until it is reloaded.
- One person is the way the list gets in. If they are away, the old list stays.
- Players cannot edit the list. A key a player changes is kept on their phone for that list
  and dropped when a new list ships.
- A song whose chart is removed or renamed while it is on the list fails CI until the list
  is updated.

## Revisit when

The weekly deploy becomes the bottleneck, which is the trigger in
[0004](0004-deploys-stay-manual.md) and would make connecting the project to Git the option
to weigh. Also when the jam asks to edit or add to the list, or a second person sets it.
