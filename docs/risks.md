# Risks

What could go wrong, how likely, how bad, and what is already done about it. It is
reviewed at each release: a risk that has changed is changed here in the same pull
request, and a closed one is marked, not deleted.

Likelihood and impact are Low, Medium or High, judged by the maintainer. Status is
Open (more to do), Mitigated (the mitigation is in place and checked) or Accepted (the
risk is understood and left as it is).

| Risk | Likelihood | Impact | Mitigation | Owner | Status |
| --- | --- | --- | --- | --- | --- |
| Copyright exposure in charts | Medium | High | The chart format rejects lyrics and melody, [CONTRIBUTING.md](../CONTRIBUTING.md) says chords only and where they may come from ([decision 0013](decisions/0013-charts-may-come-from-a-permitted-source.md)), a batch goes out when the checks pass and a chart is fixed or taken out when someone reports it (the maintainer no longer reads every chart first), each batch's issue says its chords come from a source whose terms allow it, and a chart comes out if a rights holder asks. The maintainer read the source's printed terms on 2026-12-23 and found them good. The source is not named, so the repository does not record which chart came from where | Maintainer | Open |
| Takeover of the GitHub or Vercel account | Low | High | Secret scanning and push protection are on, and the maintainer has confirmed two-factor sign-in on GitHub, Vercel and the domain registrar | Maintainer | Mitigated |
| Compromised dependency or Action | Medium | High | Actions are pinned to exact commits, Dependabot checks weekly with a 7-day cooldown on new releases, and the page's security policy blocks outbound requests | Maintainer | Mitigated |
| One-person dependency | High | Medium | How the project is run lives in the repository and the templates would serve others (see [how we work](how-we-work.md)) | Maintainer | Accepted |
| Host lock-in | Low | Low | The build is a static folder that runs on any host; the steps to move are in [suppliers](suppliers.md) | Maintainer | Accepted |
| A manual deploy done wrongly | Medium | Medium | The release checklist, a header check on the live address, and the previous deployment kept to roll back to | Maintainer | Mitigated |
| A header change breaks a deploy | Low | Medium | `scripts/securityHeaders.test.ts` pins the policy in CI, and the release checklist checks the live headers with `curl -I` right after each deploy | Maintainer | Mitigated |
| Contributor friction or weak contributions | Low | Low | The forms ask why and how we will know it is done, and CONTRIBUTING sets the stance | Maintainer | Accepted |
| A stale or wrong weekly list reaches the jam | Medium | Low | The jam's date shows on the screen, `npm run setlist` prints what it read and flags what it assumed or set aside and a date in the past or far ahead, refuses a title the post gave a key to that has no chart, and CI checks the file (see [decision 0012](decisions/0012-the-weeks-list-ships-with-the-app.md)) | Maintainer | Open |
| Process overhead outgrows the project | Medium | Low | Each document fits on a page, and a document nobody used by the next release is deleted and the deletion recorded | Maintainer | Open |
