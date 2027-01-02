# MG-027 — Hear Bang! Bang! sound effects

**Status:** Backlog
**Priority:** TBD

## User story

As a player,
I want to hear shots, explosions and a winning jingle,
so that the game feels livelier.

## Context

Bow and arrow already has sound effects generated for the project (MG-020), and the
settings let the player mute them or change the volume (MG-008).

Sources: [Bang! Bang! design](../../../functional/mini-games/bang-bang.md) and
[decisions of 2027-01-02](../../../decisions/2027-01-02-bang-bang.md), question 12

## Acceptance criteria

- [ ] Given a player fires, then a shot is heard.
- [ ] Given a shell hits the ground, then an impact is heard.
- [ ] Given a shell hits a cannon, then an explosion is heard, different from the impact
  on the ground.
- [ ] Given a player wins a match, then a short jingle plays after the explosion.
- [ ] Given the sound is muted or its volume changed in the settings, then Bang! Bang!
  respects it.
- [ ] Given the menu opens or the page is hidden, then sounds stop.
- [ ] Given sound cannot play, for example because the browser blocks it, then the game
  still works normally.

## Constraints

- Every action must stay understandable without sound.
- Generate the sounds for this project, and keep whatever generates them in the
  repository. Do not use recordings or sounds made by others.

## Out of scope

- Background music.
- A sound for the wind.

## Open questions

- Depends on MG-021.
