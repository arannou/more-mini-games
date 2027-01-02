# MG-022 — Destroy the Bang! Bang! terrain

**Status:** Backlog
**Priority:** TBD

## User story

As a player,
I want explosions to dig craters in the terrain,
so that I can open a line of fire or change the cover around a tank.

## Context

The terrain is a central part of the gameplay. Explosions change the relief, and can
expose a tank or protect it.

Source: [Bang! Bang! design](../../../functional/mini-games/bang-bang.md)

## Acceptance criteria

- [ ] Given a projectile explodes on or near the terrain, then the ground within the
  explosion disappears and leaves a crater.
- [ ] Given a crater has been dug, when a later shot passes through it, then the
  projectile is not stopped by the missing ground.
- [ ] Given several explosions happen in the same place, then the craters add up.
- [ ] Given the turn changes, then the craters stay until the end of the game.
- [ ] Given the ground under a tank is destroyed, then the tank does not stay in the
  air.
- [ ] Given a new game starts, then the terrain has no crater.

## Constraints

- What the player sees and what stops a projectile must always match.
- Digging a crater must not visibly slow the game on a smartphone.

## Out of scope

- Damage to tanks, covered by MG-021.
- Different explosion sizes, covered by MG-024.

## Open questions

- Depends on MG-021.
- See the [decisions of 2027-01-02](../../../decisions/2027-01-02-bang-bang.md),
  question 7.
