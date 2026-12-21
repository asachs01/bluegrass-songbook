# Suppliers

The three services the project depends on: what each does, what happens if it goes
away, and how to move. Costs are stated only as far as the maintainer has chosen to
publish them.

## GitHub

What it does: Holds the code and its history, runs the checks on every pull request (`.github/workflows/ci.yml`), and hosts the issues, the board, the pull requests and the releases.

If it goes away: The code and history survive in every clone, so nothing is lost. The issues, board and checks would have to be rebuilt elsewhere. The live site keeps running, because it is served from an upload to Vercel, not from GitHub.

How to move: Push the repository to any git host. The checks are one file and would be rewritten in that host's format. Export the issues first.

Cost: GitHub is on its free tier, and no cost is charged to the project.

## Vercel

What it does: Serves the built site (`dist/`) and sends the security headers set in `vercel.json`. The project is not connected to Git, so a person deploys it by hand.

If it goes away: The site is down until it is hosted somewhere else. The code is safe.

How to move: `dist/` is a plain static folder that works on any static host. The headers and the redirect from the second address have to be recreated in that host's format; `scripts/securityHeaders.test.ts` lists what must be set.

Cost: The maintainer's personal arrangement; not published.

## Domain registrar

What it does: Holds the maintainer's own domain. The `songbook.` and `setlist.` subdomains of it point at Vercel. The domain is registered outside Vercel; the registrar is the maintainer's own arrangement and is not named here.

If it goes away: Both addresses stop working until the domain is restored or the site is given a new one, and the people who have the links would need the new one.

How to move: Point the two subdomains at the new host with DNS records, and change the redirect for the second address in `vercel.json` if the host changes.

Cost: The maintainer's personal arrangement; not published.
