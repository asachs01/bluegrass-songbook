# Does every chart fit one phone screen?

Probe: [`one-screen-probe.js`](one-screen-probe.js). Dev server running
(`npm run dev`), any page open, the window at a phone size, in the browser
console:

```js
await (await import('/docs/probes/one-screen-probe.js')).default()
```

Options: `{ route: "songbook" }` walks the songs from the Songbook instead of
the Setlist; `{ limit: 3 }` runs the first three charts; `{ keys: ["G"] }`
narrows the keys.

It visits all 50 charts in all 12 keys (600 screens), picking each key through
the app's own pop-up, and measures each song screen. `fails` must be empty.
`scrolls` lists the songs whose chart does not fit, with the most pixels each
was short by. What it checks: the pager on screen, the last bar clear of the
pager, no sideways scroll, **the page itself not scrolling**, every chord box
inside its bar and its text inside the box, letters at least 20 px (16 px in a
two-chord bar) and numerals at least 14 px, rows and sections not overlapping,
and every button or link at least 44 px high.

## Readings, 2026-12-20 (Chromium, dark theme)

| Viewport | Route | `fails` | Songs whose chart scrolls (px short) | Smallest box / letter / numeral |
|---|---|---|---|---|
| 360×640 | Setlist | none | Fox on the Run 22 | 36 / 18.5 / 14 |
| 360×640 | Songbook | none | Fox on the Run 22 | 36 / 18.5 / 14 |
| 390×700 | Setlist | none | none | 39 / 20.1 / 15.9 |
| 390×700 | Songbook | none | none | 39 / 20 / 15.8 |

**Fox on the Run is the one known exception**: 22 px short at 360×640 on every
route, and no chart is to scroll by more than that. (It was first read at 24 px
from the Songbook and with Prev and Next as links: a `<button>` is border-box and
an `<a>` is not, so a link's 1 px border added 2 px to its 56 px minimum and the
pager came out 58 px. The pager's links are now `box-sizing: border-box`, 56 px
like its buttons, and it reads 22 everywhere, including by hand on Fox on the Run
as song 2 of 3 in a setlist, where Prev, the gap and Next are all 56 × 107.)

The page is one screen: 640 px tall at 360×640, nothing under the song to scroll
to (the probe's `page scrolls` check stays quiet).

## Shown failing

With `.setlist-pager button, .setlist-pager-link` forced to `min-height: 120px`
the probe reported four songs scrolling instead of one (Fox on the Run 88 px,
Ole Slew Foot 48, Blue Moon of Kentucky 7, Rocky Top 7; the Setlist route, all
12 keys). It went quiet again when the style was restored, and read Fox on the
Run at 22 px again. (That break-it was made before the border-box fix above.) I expected many charts to scroll and
only four did: most charts have room, because their rows shrink to a 36 px
minimum before they overflow. So the probe is a good check for the tightest
songs and a weak one for a small loss of height on the rest.

**Not shown firing:** `rows overlap`, `sections overlap`, `text outside its
box`, `last bar under the pager`, `pager off screen`, `page scrolls`,
`key did not change`.

## Not covered

Light theme (the pop-ups, the setlist and a song were looked at by eye, not
measured), a real phone's browser bars, and whether the screen actually stays on
(the wake lock).
