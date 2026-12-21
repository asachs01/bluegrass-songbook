# Security

## What the app does with your data

- **No accounts, cookies, analytics, ads or third-party scripts.**
- **No network calls.** Once the page has loaded, the app talks to nobody. The
  page's Content-Security-Policy (set in [`vercel.json`](vercel.json)) tells the
  browser to refuse any attempt, so a modern browser enforces this and not only
  the code.
- **Three things are kept, in your own browser's local storage:** your setlist,
  your capo choice for each key, and light or dark. They never leave your
  device. Clearing the site's data in your browser deletes them.
- **The host.** The files are served by Vercel, which, like any web host,
  handles ordinary request data such as IP addresses under its own privacy
  policy. The app adds no tracking of its own.

## Reporting a vulnerability

Please report it privately, not in a public Issue: open the repository's
**Security** tab and choose **Report a vulnerability**
(<https://github.com/pmconnolly80/bluegrass-songbook/security/advisories/new>).

This is a hobby project run by one person, so replies may take a few days.

## For contributors

The privacy promise above is kept by tests, so a change that breaks it fails
the checks:

- Do not add network calls (`fetch`, `XMLHttpRequest`, `WebSocket` and so on),
  trackers or scripts from another site.
- The one inline script in `index.html` (it sets the theme before the first
  paint) is allowed by a hash in `vercel.json`. If you edit that script, the
  test in `scripts/securityHeaders.test.ts` fails until the new hash is put in
  the Content-Security-Policy.
- If a change genuinely needs a looser policy, say why in the pull request.
