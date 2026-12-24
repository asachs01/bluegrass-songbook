# Security

## What the app does with your data

- **No accounts, cookies, analytics, ads or third-party scripts.**
- **Nothing is sent anywhere in the background.** Once the page has loaded, the
  app contacts no server. The page's Content-Security-Policy (set in
  [`vercel.json`](vercel.json)) tells the browser to block the usual ways a page
  sends data out (`fetch`, `XMLHttpRequest`, WebSocket, beacons) and to refuse
  scripts, styles and images from other sites. So the browser holds that line,
  not only the code.
- **Three things are kept, in your own browser's local storage:** your capo
  choices (including the "no capo" switch), a key you change on a song of the
  week's list, and light or dark. They never leave your device. Clearing the
  site's data in your browser deletes them. The week's list is part of the app
  itself, so you send nothing to get it. A setlist saved by an earlier version
  stays in your browser, unread, until you clear the site's data.
- **The host.** The files are served by Vercel, which, like any web host,
  handles ordinary request data such as IP addresses under its own privacy
  policy. The app adds no tracking of its own.

## Reporting a vulnerability

Please report it privately, not in a public Issue: open the repository's
**Security** tab and choose **Report a vulnerability**
(<https://github.com/pmconnolly80/bluegrass-songbook/security/advisories/new>).

This is a hobby project run by one person, so replies may take a few days.

## Hosting your own copy

The policy above, and the other security headers, are sent by the host from
[`vercel.json`](vercel.json). If you put a copy on another host, send the same
headers there, or the browser has nothing to enforce.

## For contributors

The promises above are watched by tests, so a change that breaks one fails the
checks:

- Do not add network calls (`fetch`, `XMLHttpRequest`, `WebSocket` and so on),
  trackers or scripts from another site.
- The one inline script in `index.html` (it sets the theme, and the colour of
  the browser's own bar, before the first paint) is allowed by a hash in `vercel.json`. If you edit that script, the
  test in `scripts/securityHeaders.test.ts` fails and tells you the new hash to
  put in the policy.
- If a change genuinely needs a looser policy, say why in the pull request.
