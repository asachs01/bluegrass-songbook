# Bluegrass Songbook

Chord charts for a bluegrass jam, one screen per song. Open a song, pick the key
the leader called, and the app shows where to put the capo and which chords to
play. It has no accounts and makes no network calls: the charts and the week's
list are in the page, and the only things it remembers (a capo choice per key, a
key you change on a song, light or dark) stay in your own browser.

- **Songbook** (`#/songbook`): find a song by its first letter or any word of its title.
- **Setlist** (`#/setlist`): the week's list, set by the maintainer after the jam
  leader posts it, in the leader's order and keys, with Prev and Next on each song.
  Any other song is one tap away, in the Songbook.
- **A song**: the chart as letters and as numbers (I, IV, V), the key, and a tappable
  capo card listing the ways to play that key, with the one you picked kept per key.

## Run it

```
npm install
npm run dev        # the dev server (http://localhost:5173)
npm test           # unit tests
npm run lint
npm run build      # type-checks, then builds the static folder, dist/
```

`dist/` is a plain static folder. It uses relative paths and `#/` routes, so it
works from the root of a site or from any folder inside one.

## How a chart is written

One file per song in `content/charts/`, in numerals, so it works in every key:

```json
{
  "title": "Old Home Place",
  "defaultKey": "G",
  "mode": "major",
  "sections": [
    {
      "label": "Verse",
      "bars": [["I"], ["III7"], ["IV"], ["I"], ["I"], ["I"], ["V"], ["V"]]
    }
  ]
}
```

- A bar is one chord, or two chords for a split bar: `["I", "V"]`.
- Numerals are written as in the key's own scale (`I`, `bVII`, `iv`, with a `7` for a
  dominant seventh). `mode` is `major`, `dorian`, `aeolian` or `mixolydian`.
- **No lyrics and no melody.** The format rejects any field it does not know, so
  lyrics and melody have no field to go in.
- A title must be in `content/titles.txt`.

After editing a chart, run `npm run validate:charts`. It checks every file, prints
each chart as a grid in its own key so a slip is visible, and rebuilds the manifest
`content/charts/index.json` only if everything passes.

## How the week's list is set

The list lives in `content/setlist.json` and ships with the app. After the jam leader
posts it, the maintainer copies the post and runs:

```
pbpaste | npm run setlist -- --date 2026-12-27
```

It reads the post, prints the date and each song with its key, and writes the file. It
also lists what it assumed or set aside: a key taken from the chart because the post gave
none, a song listed twice, and lines it read as talk. It stops on a title the post gave a
key to that the app has no chart for. It warns, without stopping, when the date is in the
past or more than 60 days ahead, which is almost always a typo. `--file` takes a path instead; keep the file outside
the repository, because the post is the leader's wording. The steps around it are in
[docs/how-we-work.md](docs/how-we-work.md).

## Privacy and security

No accounts, cookies, analytics or third-party scripts. Nothing is sent anywhere
in the background: the page's Content-Security-Policy (in `vercel.json`) tells
the browser to block the usual ways a page sends data out, and tests check for
it. Your capo choices, key changes and theme stay in your own browser's local
storage. The host (Vercel) serves the files and handles ordinary web request
data under its own privacy policy. To report a vulnerability, see
[SECURITY.md](SECURITY.md).

## Contributions

Issues and song requests are welcome, and so are pull requests, though none are
solicited. Start with [CONTRIBUTING.md](CONTRIBUTING.md); how the project is run
is in [docs/how-we-work.md](docs/how-we-work.md). For the whole picture in five minutes
(why, goals, decisions, risks, releases), take the tour in [docs/README.md](docs/README.md).

## Licence

This is under the [PolyForm Noncommercial License 1.0.0](LICENSE). In plain words:
the code and the charts are **source-available, not open source**. You may use,
change and share them for personal purposes and for other non-commercial
purposes. You may not sell them or use them commercially. [`LICENSE`](LICENSE) is
the full text, and it is the only thing that counts.
