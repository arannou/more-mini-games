# MG-012 — Show an advertising banner

**Status:** Backlog
**Priority:** TBD

## User story

As a player,
I want advertising to stay separate from the game controls,
so that it does not interrupt gameplay.

## Context

The product overview calls for an advertising banner at the bottom of the
main page. The first version is a "house" banner: it promotes our own games and uses no
ad provider.

Sources: [Product overview](../../../functional/product.md) and
[advertising decisions](../../../decisions/2026-12-30-advertising.md)

## Acceptance criteria

- [ ] Given the main page is shown, then the advertising banner is placed at
  the bottom of that page.
- [ ] Given a game's detail page is shown, then the banner is placed at the bottom of
  that page.
- [ ] Given the banner is shown, then it promotes a game from our own collection.
- [ ] Given the player selects the banner, then the detail page of the promoted game
  opens.
- [ ] Given any country or platform, then the banner works in the same way.
- [ ] Given a mini-game is running full screen, then the main-page banner does
  not cover the active game controls.
- [ ] Given the banner cannot load, then the main page and game navigation
  remain usable.

## Constraints

- Keep the banner outside essential controls and respect the game's available
  viewport.
- Do not contact any third party to show the banner.
- Do not add tracking or request advertising-related permissions without an
  approved product and privacy decision.

## Out of scope

- Ads from an ad provider (MG-030).
- Links to other sites or to a donation page.

## Answered questions

- Does the banner appear on game detail pages as well as the main collection? Yes
  ([decisions of 2026-12-30](../../../decisions/2026-12-30-remaining-questions.md), question 6).
- Is the app for children? Children can play (question 7).
- Which ad provider is planned? None for now; the banner shows our own games
  ([advertising decisions](../../../decisions/2026-12-30-advertising.md), questions 1 and 6).
- Is the banner the same everywhere? Yes (question 5).

## Open questions

- None.
