# MG-022 — Destroy the Bang! Bang! terrain

**Status:** Backlog
**Priority:** TBD

## User story

As a player,
I want explosions to dig craters in the terrain,
so that I can open a line of fire to the other cannon.

## Context

The terrain is a central part of the gameplay, and explosions change the relief.

Sources: [Bang! Bang! design](../../../functional/mini-games/bang-bang.md) and
[decisions of 2027-01-02](../../../decisions/2027-01-02-bang-bang.md), question 7

## Acceptance criteria

- [ ] Given a shell explodes on the terrain, then the ground within the explosion
  disappears and leaves a crater.
- [ ] Given a crater has been dug, when a later shot passes through it, then the shell
  is not stopped by the missing ground.
- [ ] Given several explosions happen in the same place, then the craters add up.
- [ ] Given the turn changes, then the craters stay until the end of the match.
- [ ] Given a shell explodes right beside a cannon, then a small piece of ground stays
  under the cannon, and the cannon does not move.
- [ ] Given a new match starts, then the terrain has no crater.

## Constraints

- What the player sees and what stops a shell must always match.
- Digging a crater must not visibly slow the game on a smartphone.

## Out of scope

- Explosions of different sizes (MG-024).

## Open questions

- Depends on MG-021.
