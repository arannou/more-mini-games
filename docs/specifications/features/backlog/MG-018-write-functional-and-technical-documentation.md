# MG-018 — Write functional and technical documentation

**Status:** Backlog
**Priority:** TBD

## User story

As a contributor,
I want up-to-date functional and technical documentation,
so that I can understand what the app does and change it safely.

## Context

`docs/functional/` holds the original product ideas, not what the app does today.
`docs/functional/design.md` is empty. `docs/technical/` has
architecture notes, but no guide for adding a game or releasing the app.

## Acceptance criteria

- [ ] Functional documentation describes each existing screen and how the player
  moves between them, including the Back button.
- [ ] Functional documentation describes the rules, scoring, levels and controls of
  each playable game as they work today.
- [ ] Functional documentation clearly separates what exists from what is planned.
- [ ] Technical documentation explains how to install, run, test, lint and build the
  app, and how to add a game to the collection.
- [ ] Technical documentation matches the current code, including navigation and the
  automatic checks and builds once they exist.
- [ ] The README links to both, and no link in the documentation is broken.

## Constraints

- Functional documentation goes in `docs/functional/`, and technical
  documentation in `docs/technical/`.
- Describe only behavior checked in the code or the running app.
- Link to existing pages instead of repeating them.

## Out of scope

- A help section inside the app.
- Generated API reference pages.

## Open questions

- None
