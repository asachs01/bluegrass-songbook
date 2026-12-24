# Weekly setlist, set by the maintainer: design

Status: draft, waiting for the maintainer's approval
Date: 2026-12-23
Replaces: issue 38 (build the setlist from the leader's post) and the in-app paste box that issue 35 shipped

## Intent and why

Each week the jam leader posts the songs and keys in the group chat. The first design asked
every player to copy that post into the app. After the jam looked at the app and the
maintainer talked to players, the direction changed: the search box works and stays, and the
list itself should simply be there when a player opens the app. The maintainer sets it once
the leader has posted. Players do nothing.

## Goals

- A player opens the app and this week's list is already on the Setlist screen, in the
  leader's order and keys.
- Setting the list takes the maintainer a few minutes from the leader's post: one command,
  then the usual pull request and release.
- The page still makes no network call and has no account.
- A list naming a song the app lacks, or a key that is not real, fails a check before it can
  merge.

## Non-goals

- Syncing between phones, accounts, or a bot or server that reads the chat.
- Players building or editing their own lists.
- The list going live the moment the leader posts. It is live when the maintainer has
  released it.
- Changes to the charts, the song screen's layout, the capo sheet or the Songbook screen.

## Anti-goals (a failure even if it technically works)

- A player has to paste, tap a link or press a button to see the list.
- A silently partial list: seven songs shown when the leader posted eight.
- A player cannot tell this week's list from last week's.
- Anything that sends data out of the page.

## Constraints

- The security policy blocks all network calls from the page (`connect-src 'none'`, decision
  0002). The list cannot be fetched. It ships inside the build, the way the charts do
  (`content/charts/index.json` is imported at build time).
- Deploys are manual (decision 0004). `main` is protected: a pull request and the `check` CI
  job are required.
- A deploy that changes the live site is a release and gets a date tag (decision 0007).
- Phones first, 360 by 640. The Setlist screen must keep fitting that view with a full list.
- The repository is public. No wording from the leader's post goes into a file, test or
  fixture; tests use invented lists.

## Approaches

### How the list reaches phones

1. **Baked into the release (chosen by the maintainer).** The list is a content file. The
   maintainer commits it, merges and deploys. Players open the app and it is there. Cost: a
   pull request and a deploy each week, and phones show last week's list until the deploy.
2. **A link the maintainer posts in the chat.** No deploy and it works at once, but every
   player still taps. That keeps the step the maintainer wants gone.
3. **A bot or server reading the chat.** Needs network calls and an account, so it needs a
   charter conversation first. Not allowed here.
4. **The page fetches a list file at runtime.** Needs the security policy loosened, and the
   file would still need a deploy, so it gains nothing. Not considered further.

### What the player's screen does with the list

- **A. Seed once per new list.** The first open after a new list ships replaces the saved
  setlist, and the existing editing stays. Smallest change; I recommended it.
- **B. Read-only (chosen by the maintainer).** The screen shows the file. Edit, "+" and the
  saved list go away. Reason given: players will not make their own lists. Accepted
  consequence: a song called mid-jam that is not on the list is found by search and opens,
  but is not added to the list.

## The design

### The list file

`content/setlist.json` holds the date of the jam the list is for and the songs in order, each
a chart and a key. It names songs by slug, so a person can read it in a pull request. The
exact field names are the builder's call.

The date is the jam's, and the maintainer gives it each week. The script requires it and has
no default, so it never guesses which day the jam is. A player can tell a stale list because
it names a jam that has passed.

### The weekly routine

The maintainer expects to do this in a session with the coding assistant, so the steps are
written to work either way: by the assistant at the maintainer's word, or by the maintainer
alone.

1. The maintainer gives the leader's post and the jam's date (in the session, or at the
   command line).
2. `npm run setlist` is run with the post and the date. It reads the post with the same
   reader the paste box used (`readPastedList`), writes `content/setlist.json`, and prints
   what it found: the date, each song with its key, and any title the post gave a key to that
   the app has no chart for.
3. The maintainer reads the printed list against the post. In a session the post is right
   there to compare.
4. Branch, commit, pull request. CI checks the file. The maintainer approves the merge.
5. Release at the maintainer's word: tag the owner's local date, GitHub Release, deploy,
   check the live site. The assistant never merges or deploys on its own.

### In the app

```
Setlist                    Songbook
Jam of Dec 27
[ Find a song              ]
1  Big Eyed Rabbit              G
2  ...
[ Browse all songs ]
```

- The Setlist screen shows the file's list under the jam's date. There is no Edit button.
- The box above the list is a search. A result opens that song. There is no "+". A result
  that is on the list still says "In list".
- A song on the list shows "3 of 8" and Prev and Next, as now. A song opened by search that
  is not on the list shows no Prev and Next, as now.
- With no songs in the file the screen says there is no list yet and leaves the search
  and Browse working.
- **Key changes.** A player can still change a song's key from the Jam key button. The
  choice is remembered on that phone for that list, and is dropped when a different list is
  live. It is not written back into the list.

### What goes away

The paste box and its preview, "+" on results, Edit with reorder and remove, the saved-list
hook, and the functions that add, remove, move, replace or merge songs, with their tests.
`readPastedList` stays, because the script uses it.

### Old saved lists

A player's old saved list stays in their phone's storage, unread and not deleted.

## Calls I made (the maintainer should check these)

- A key change is remembered per phone until the next list ships, rather than forgotten on
  reload (phones drop background tabs mid-jam) or removed.
- The script refuses to write the file when the post names a title with a key that the app
  has no chart for, and says which. An option writes the rest anyway and says what was left
  out.
- A title with no key and no chart is read as talk and cannot be reported. The maintainer's
  read of the printed list against the post is the check for that.
- A song with no key in the post takes the chart's default key.
- A list-only release is tagged and gets a GitHub Release, as decision 0007 requires, but
  does not get a release record and retro each week. That needs a new decision record.
- Old saved lists are left alone rather than deleted.
- The paste box goes, even though the maintainer's phone check of it looked good, because
  there is nothing left for it to paste into.

## Left to the builder

- The file's shape and names, and how the script takes its input.
- Where remembered key changes are stored and how they are tied to the list.
- Whether `readPastedList` stays under `src/lib` or moves.
- The exact wording on the screen, within the app's plain style.

## Records and documents that change with it

- A new decision record: list-only releases, the weekly routine, and why deploys stay manual
  even weekly. It answers decision 0004's "revisit when releases are regular".
- `docs/roadmap.md` (the Now item), `docs/how-we-work.md` (the weekly routine), and the
  README line for the jam if it names the old button.
- Issue 38 is closed as superseded, with the reason. Issue 35's record notes what replaced
  it. A new issue carries this work.
- `docs/risks.md` gets the stale-list risk below.
- The jam is told in one line that the list is already in the app. Its earlier instructions
  name the paste button.

## Risks and checks

- **One person is the way the list gets in.** If the maintainer is away, the app shows the
  old list, and the date shows it. The fallback is search and the Songbook.
- **A tab left open since last week** keeps last week's list until it is reloaded. The date
  on the screen shows it.
- **A misread post.** The script prints what it read and refuses a missing chart. Issue 12 (a
  lone lowercase "a" after a spaced hyphen reads as key A) is why the maintainer reads the
  printout before merging.
- A test checks `content/setlist.json`: every song exists in the manifest, keys are real,
  no song twice, a valid date. CI runs it, so a bad list cannot merge.
- The 360 by 640 check is run on the Setlist screen with eight songs, and the security-headers
  test must still pass unchanged.

## How we will know it worked

After the first week, ask the jam whether the list was there when they opened the app, and
record what they say in `docs/notes/` (charter success measure 1).
