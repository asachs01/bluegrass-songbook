# 0008 Kanban with on-demand releases

Status: Accepted
Date recorded: 2026-12-20
Carried by: [PR #3](https://github.com/pmconnolly80/bluegrass-songbook/pull/3), which added the flow, the forms and the templates

## Context

The project needed a visible way of being managed. It has one maintainer, no calendar and
no way to say when a change involving anyone else will land. Feedback arrives in the jam's
group chat, not on GitHub. Whatever was chosen had to be real and also work unchanged if
one, three or ten more people turned up.

## Decision

A Kanban board on GitHub with the columns `Backlog → Ready → In progress → In review →
Merged → Released`, work in progress kept low, and a release whenever something is worth
shipping. Three approaches were weighed:

- **Kanban, releases on demand.** Matches how the project really runs. Cheap, reversible,
  and every artefact is something GitHub already shows publicly. Chosen.
- **Two-week Scrum.** Looks the most agile, but it would be performed with one participant
  on a schedule nobody holds the project to. An empty cadence is process theatre.
- **Chat-led.** Matches where feedback arrives, but it is not public, not searchable and
  leaves no trail to a release. Kept as an intake channel only.

## Consequences

- Flow and judgement are visible; planning rhythm is not. The roadmap and the risk register
  carry the planning evidence instead.
- The templates and documents would work under Scrum if that were ever wanted.

## Revisit when

Several people contribute at once and want a shared rhythm, or releases become regular.
