# MG-012 — Show an advertising banner

**Status:** Backlog
**Priority:** TBD

## User story

As a player,
I want advertising to stay separate from the game controls,
so that it does not interrupt gameplay.

## Context

The product overview calls for an advertising banner at the bottom of the
main page.

Source: [Product overview](../../../functional/product.md)

## Acceptance criteria

- [ ] Given the main page is shown, then the advertising banner is placed at
  the bottom of that page.
- [ ] Given a mini-game is running full screen, then the main-page banner does
  not cover the active game controls.
- [ ] Given the banner cannot load, then the main page and game navigation
  remain usable.

## Constraints

- Keep the banner outside essential controls and respect the game's available
  viewport.
- Do not add tracking or request advertising-related permissions without an
  approved product and privacy decision.

## Out of scope

- Selecting an ad provider or defining ad content.

## Open questions

- Which ad provider and supported platforms are planned?
- Does the banner appear on game detail pages as well as the main collection?
- What consent, privacy, and age-related requirements apply?
