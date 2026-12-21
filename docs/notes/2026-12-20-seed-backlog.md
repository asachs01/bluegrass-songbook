# Seed backlog (staged for review)

The first eleven items for the board. Each is a real, known rough edge or gap of this
project, restated in plain words. They are staged here, read once by the maintainer, and
only then created as issues from these exact words, so that nothing public is written
that was not reviewed. After that the issues are the record and this note is history.

Each item has the fields the issue forms ask for: why, acceptance criteria and a guardrail
check. Size is a label, added at triage. Items 3, 4 and 5 are marked Ready because they
are the roadmap's "Now"; the rest start in the Backlog.

## 1. Review Dependabot's major-version bump of `@types/node`

Labels: `dependencies`, `size:S`
Why: Dependabot has an open pull request (#2) that moves the Node type definitions to a new major version. A major bump can change the types the build and the scripts rely on, so it should be read and tried before it is merged, not merged because it is green.
Acceptance: The pull request is merged, or closed with a note saying why; build, tests and lint pass with whichever version is kept; and the types match the Node version that CI and local development use.
Guardrail check: Development-time types only. Nothing it changes reaches the page.

## 2. Replace the stock favicon (the maintainer chooses)

Labels: `enhancement`, `size:S`
Why: The tab icon is the generic logo that came with the build tool, so the site looks unfinished and is easy to mistake for a different project.
Acceptance: The maintainer chooses the design; `public/favicon.svg` is replaced with it; it is readable at tab size on light and dark browser themes; the security-header tests still pass.
Guardrail check: An image served from the same site. No network call and no tracking.

## 3. Make disabled Prev and Next buttons look disabled

Labels: `bug`, `size:S`
Why: On a song opened from the setlist, a Prev or Next button with nowhere to go (the first or last song) looks the same as a live one, so a player taps it and nothing happens.
Acceptance: A button with nowhere to go looks disabled, not only inert, and says so to a screen reader; live buttons look unchanged; the touch-target test still passes; checked on the 360x640 phone view.
Guardrail check: Styling only. No lyrics, melody, accounts or network calls are involved.

## 4. Keep the browser bar light in light mode

Labels: `bug`, `size:S`
Why: In light mode the page is light, but the colour the browser uses for its own bar on a phone (the `theme-color` setting) stays dark, so a dark strip sits above a light page.
Acceptance: In light mode the bar matches the light page and in dark mode the dark one; changing the theme with the toggle updates it without a reload; checked on a phone.
Guardrail check: Reads the theme the page already stores in the browser. Nothing is sent anywhere.

## 5. Remember the key picked from the Songbook

Labels: `enhancement`, `size:M`
Why: A player picks the key the leader called on a song opened from the Songbook. When they move to the next song, the pick is lost and has to be made again, song after song, at a jam.
Acceptance: The key stays picked while the player moves between songs and the list until they change it; the maintainer decides whether it lasts for the visit or is remembered in the browser, and records the choice; the setlist and the capo choices are unaffected; tests cover it; if a new value is stored, the README's list of what the page remembers says so.
Guardrail check: At most one more value kept in the player's own browser. Nothing leaves the device and there are no accounts.

## 6. Keep open tabs in sync on the setlist and capo choice

Labels: `enhancement`, `size:M`
Why: A change to the setlist or to a capo choice made in one tab is not seen in a second open tab until it is reloaded, which is confusing when a page is open twice, for example on a tablet.
Acceptance: Changing the setlist or a capo choice in one tab shows in another tab of the same browser without a reload; it uses the browser's own storage notifications; a test covers it.
Guardrail check: Local browser events only. No network call and no accounts.

## 7. Bring accent backgrounds into the contrast check

Labels: `bug`, `size:M`
Why: Text on the translucent accent backgrounds measures about 4.9 to 1 when worked out by hand, above the 4.5 to 1 minimum, but the test that guards contrast does not cover them, so a colour change could break readability without anything failing.
Acceptance: The contrast test covers every accent background in light and in dark; changing one colour to a failing value makes the test fail.
Guardrail check: Colour values and a test only.

## 8. Stop a lowercase word after a hyphen being read as a key

Labels: `bug`, `size:S`
Why: When the leader's "Title - Key" post is pasted, a lowercase word after a spaced hyphen that happens to look like a key name can be read as the key instead of as part of the title.
Acceptance: A pasted line whose text after the hyphen is not a key is not given a key; every format the leader uses still reads correctly (the existing paste tests pass); a new test covers the lowercase case.
Guardrail check: Parses pasted text on the device only. No network call and no new dependency.

## 9. Make pasting a very long run of spaces fast

Labels: `bug`, `size:S`
Why: Pasting text with tens of thousands of spaces in a row, with text on both sides, makes the paste parser slow: about half a second at 40,000 spaces and about four times that at 80,000, because its pattern backtracks and the time grows with the square of the run. A phone is likely to be slower.
Acceptance: A test pastes 40,000 spaces between two words and finishes in well under a tenth of a second; ordinary pastes read exactly as they did before.
Guardrail check: Parses pasted text on the device only. No network call and no new dependency.

## 10. Add a home-screen icon and web app manifest

Labels: `enhancement`, `size:M`
Why: Players can save the songbook to their phone's home screen, and the jam was shown how. Without an app icon and a web app manifest the tile is a generic one and the page opens in the browser, not full screen like an app.
Acceptance: The saved tile has the songbook's name and icon and opens full screen on iPhone and Android, or the check on a kind of phone not available is recorded as untested; the security policy gains the one allowance a manifest needs, and its test says so; the page still makes no network calls.
Guardrail check: Same-site static files only. It touches the security policy, so the pull request says so and the policy's test changes in the same pull request.

## 11. Add `npm run new-chart` for the three-step chart intake

Labels: `enhancement`, `size:M`
Why: Adding a chart means creating its file in `content/charts/`, adding its title to `content/titles.txt`, and running the validator that rebuilds the manifest. Missing a step fails late and confuses a chart writer. A helper can do the steps in order.
Acceptance: `npm run new-chart` with a title creates a starter chart in numerals, adds the title to the list and runs the validator; it fails clearly if the title is already there; a test covers it; the README's "How a chart is written" mentions it; no new dependency.
Guardrail check: Writes chords and section labels only, and the chart format still rejects any other field. A build-time script that is not shipped.
