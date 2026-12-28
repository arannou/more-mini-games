# MG-005 — View high-score history

**Status:** Backlog
**Priority:** TBD

## User story

As a player,
I want to see my scores and high-score history for a mini-game,
so that I can track how well I play over time.

## Context

The product overview lists high-score history on each game's detail page. The
Bow and Arrow design also calls for current-score and high-score counters.

Sources: [Product overview](../../../functional/product.md) and
[Bow and Arrow design](../../../functional/mini-games/bow-and-arrow.md)

## Acceptance criteria

- [ ] Given a Bow and Arrow level is active, then the current score and
  high-score value are visible.
- [ ] Given a player opens a game's details, then the available score history
  for that game is shown.
- [ ] Given a game ends with a score, then the result is available in that
  game's score history.

## Constraints

- Keep score history associated with the correct mini-game.

## Out of scope

- Online leaderboards or comparing scores with other players.

## Open questions

- Is score history stored per device, per signed-in account, or both? signed account. You got to be signed in to access the high scores featues
- How many scores should be kept, and how should they be ordered? Only five, highest on top and date by the side.
- Do scores from different levels use separate records? no, the scores are the sum of a played game, all levels considered.
