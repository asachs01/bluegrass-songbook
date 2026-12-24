# Contributing

Thank you for looking. This is a small project, run by one maintainer for a bluegrass jam.
Nobody is obliged to contribute, and nothing here is a promise to reply by a date.

## What is welcome

- **Issues, ideas and song requests.** Use the forms: they ask why you want it and how we
  will know it is done. The songbook is meant to adapt: anything that adds to what it can
  do, or makes it easier to use, is fair game. The exception is the guardrails below;
  changing one starts with a conversation in an issue, not a pull request.
- **Pull requests** are welcome but not solicited. For anything bigger than a typo or a
  chart, open an issue first so we can agree what "done" means before you write it.

## Rules a contribution follows

- **Chords only.** A chart has no lyrics and no melody. The chords are your own
  arrangement, or come from a source whose terms allow them to be copied and shared; say
  which in the issue
  ([decision 0013](docs/decisions/0013-charts-may-come-from-a-permitted-source.md)). The
  chart format rejects any other field, and `npm run validate:charts` checks every chart.
- **No network calls and no accounts.** The page tells the browser to block the usual ways
  of sending data out, and tests check for them.
- Every pull request passes CI and the checklist in the pull-request template.

## Licence

By opening a pull request you agree that your contribution is under the project's licence,
the PolyForm Noncommercial License 1.0.0 (see [LICENSE](LICENSE)). The code and the charts
are source-available, not open source: personal and other noncommercial use only.

## Where to start

- **Chart writers:** the song request form, and the chart rules in the
  [README](README.md) under "How a chart is written".
- **Phone testers:** the bug or test report form. The phone check is in
  `docs/probes/one-screen-check.md`.
- **Developers:** the README's "Run it", then [how we work](docs/how-we-work.md).

## Security

Never report a vulnerability in an issue. Use the private form described in
[SECURITY.md](SECURITY.md).
