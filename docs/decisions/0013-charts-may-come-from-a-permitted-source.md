# 0013 Charts may come from a source whose terms allow it

Status: Accepted
Date recorded: 2026-12-23
Carried by: [pull request #59](https://github.com/pmconnolly80/bluegrass-songbook/pull/59), recording the maintainer's decision of 2026-12-23 on a jam member's offer of about 275 charts
Amended: 2026-12-24, on the maintainer's word, to take the rest of that member's charts in one batch ([#65](https://github.com/pmconnolly80/bluegrass-songbook/issues/65)) and to go out when the checks pass, not after each chart is read

## Context

[Decision 0001](0001-charts-hold-chords-only.md) keeps lyrics and melody out and calls a
chart written in numbers the project's own arrangement. [CONTRIBUTING.md](../../CONTRIBUTING.md)
said the chords of a chart are the contributor's own. A jam member keeps a songbook of 326
songs for another jam. All 50 of this project's songs are in it, and about 275 are not. They
wrote a converter to the project's numeral format, and 267 charts pass the validator. Most
of those charts were taken from a 2018 songbook PDF that a folk society published and gives
away free. The member asked whether that fits the "own arrangement" rule, and said they
would send nothing without checking it by hand in small batches, and bring over chords only.

The maintainer's view is that a songbook its publisher gives away free to the public is a
fair source for chords, so the rule need not require that every chord be someone's own.

On 2026-12-24 the first 25 charts went live ([release 2026.12.24.2](https://github.com/pmconnolly80/bluegrass-songbook/releases/tag/2026.12.24.2)),
and a person had looked at two of them. The maintainer chose to take the rest of the member's
charts, about 240, in one batch, and to put them live when the automated checks pass, not after
reading each one: the jam will say if a chart is wrong, and it can be fixed then.

## Decision

A chart may be taken from a source, such as a songbook its publisher makes freely available,
as long as that source's terms allow its chords to be copied and shared. A chart is still
chords and section labels only: no lyrics and no melody, and the chart format and
`npm run validate:charts` still reject anything else. The maintainer does not have to read
every chart before it goes live: a batch goes out when the automated checks pass (the
validator, the tests and the one-screen probe), and a chart that turns out to be wrong is
fixed, or taken out, when someone reports it. Each batch's issue says that its chords come
from a source whose terms allow it. The source itself is not named on the issue, in the pull
request or in the app, and the chart format has no field for it.

This changes one premise of 0001 (the chords need not be the contributor's own) and leaves
its decision as it was.

## Consequences

- CONTRIBUTING.md now says a chart's chords are your own arrangement or come from a source
  whose terms allow it, and points here. The copyright risk in the
  [risk register](../risks.md) is rated again to match.
- A chart taken from a source keeps whatever terms that source puts on it. The project's
  noncommercial licence ([0006](0006-noncommercial-licence.md)) covers the project's own
  work and nothing more than the maintainer can license.
- **Checked by the maintainer:** on 2026-12-23 the maintainer read the terms printed in
  the songbook and found them good: the chords may be copied and shared. This record
  rests on that reading and does not quote the wording.
- **Not named:** by the maintainer's choice a batch does not name its source. The cost is
  that the repository does not record which chart came from where, so taking a chart out
  on request rests on the maintainer's own knowledge of the batch.
- A chart comes out at once if its publisher or any rights holder asks.
- **A wrong chart can reach the jam.** The checks keep out lyrics and melody, a title already
  in the songbook, and a chart that does not fit one phone screen. They cannot tell whether
  the chords are right. The first batch showed it: Pretty Polly is six bars, and it was kept as
  it was. The jam mostly speaks up in its group chat, and the maintainer files what they hear
  as an issue, then fixes the chart or takes it out. The cost is a wrong chart in front of
  players until someone says so.
- Charts arrive in batches through an issue first, with the one-screen check run on each
  batch. The first was 25 charts, as the contributor offered; the rest of that member's charts
  are one batch ([#65](https://github.com/pmconnolly80/bluegrass-songbook/issues/65)). The
  maintainer will wait to release again until the rest are in. A helper for the steps
  of adding a chart ([#15](https://github.com/pmconnolly80/bluegrass-songbook/issues/15))
  would make a large intake safer.

## Revisit when

The terms of the source turn out not to allow copying or sharing, or its publisher or a
rights holder objects. Also when the repository needs to show where a chart came from, or
when wrong charts are reported often enough that the maintainer wants to read each one
before it goes live again.
