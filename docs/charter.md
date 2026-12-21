# Charter

What this project is for, what it will not do, how we tell whether it is working, and
who does what. One page. If something here stops being true, change it in the same pull
request that makes it untrue.

## Why

A bluegrass jam moves fast. The leader calls a song and a key, and everyone needs the
chords on a phone, in that key, at a glance. The Bluegrass Songbook is chord charts for
that jam: one screen per song, written in numbers (I, IV, V) so any key works, with a
capo helper and a setlist. It is a small product meant to be dependable, not clever.

## Goals

- **Useful at the jam.** A player opens a song, picks the key the leader called, and
  sees the chords and where to put the capo, on a small phone screen, in a dim room.
- **Easy to keep.** Adding a chart is three small steps and a check that catches
  slips. Changing the app is done through pull requests that CI must pass.
- **Safe to use.** Nothing the player does is sent anywhere. See the guardrails.
- **Meant to adapt.** The project should grow into what its users and anyone who
  builds on it need, as long as it stays inside the guardrails. A change that would
  cross one starts with a conversation, not a pull request.
- **Visibly well run.** How work is chosen, shipped and checked is written down and
  built into the templates and checked by tests wherever a test can check it, so a
  stranger can see it without asking.

Not goals: accounts, analytics, advertising, a social feature, a commercial product, or
recruiting a community. If people join, the flow already serves them; the project does
not depend on it.

## Guardrails

These are the lines the project does not cross. A change that touches one needs a
recorded decision first.

- **Chords only.** No lyrics and no melody, because of copyright. The chart format
  rejects any field it does not know, so lyrics and melody have no field to go in.
- **No accounts.** Nothing to sign up for or sign in to.
- **No network calls from the page.** The Content-Security-Policy blocks the usual ways a
  page sends data out, and a test checks that it does.
- **Noncommercial.** The PolyForm Noncommercial 1.0.0 licence applies; the `LICENSE` file
  is the authority.

## Success measures

There is no analytics, by design, so success is what can be checked or asked, not counted.

1. **The jam uses it and says so.** The jam leader and the players use it at the jam and
   say it helps. This is qualitative, and what they say is recorded in `docs/notes/`.
2. **Every chart is right.** Every chart passes validation and the one-screen check on a
   phone (`docs/probes/`).
3. **The guardrails hold.** CI is green on `main`, and no guardrail has regressed.
4. **Changes reach the jam quickly.** A change can go from merged to live and verified in
   one sitting.

With few releases the numbers are small; they are shown as they are, with the sample size.

## Roles

- **Maintainer.** Sets direction and approves every merge and every deploy. Currently the
  only builder.
- **Stakeholders.** The jam leader, who calls the key for each song, and the jam players,
  who use it. They are consulted informally in the jam's group chat. The maintainer turns
  what they say into issues on their behalf.
- **Contributors.** None yet. Three kinds are possible and each has a way in: musicians who
  write charts, phone testers, and developers. See [CONTRIBUTING.md](../CONTRIBUTING.md).
- **AI assistance.** The work is done with an AI coding assistant, openly. Each pull
  request says whether it was AI-assisted and who reviewed it, and the maintainer approves
  every merge and every deploy. The flow is in [how-we-work.md](how-we-work.md).

## Running costs

No cost is charged to the project. Hosting and the domain are the maintainer's personal
arrangements, and their cost is not published.
