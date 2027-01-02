# MG-037 — Hear car and junction sounds

**Status:** Backlog
**Priority:** TBD

## User story

As a player,
I want to hear when a junction changes and when a car arrives,
so that I can follow several cars without looking at all of them.

## Context

The other games have sound effects made for the project (MG-020 and MG-027), and the settings
let the player mute them or change the volume (MG-008).

Sources: [Train of Thought design](../../../functional/mini-games/train-of-thought.md) and
[decisions](../../../decisions/2027-01-02-train-of-thought.md), question 8

## Acceptance criteria

- [ ] Given the player changes a junction, then a short sound is heard.
- [ ] Given a car reaches its garage, then a sound of success is heard.
- [ ] Given a car reaches the wrong garage, then a different sound is heard.
- [ ] Given a round ends within the mistakes allowed, then a short jingle plays.
- [ ] Given the sound is muted or its volume changed in the settings, then the game respects
  it.
- [ ] Given the menu opens or the page is hidden, then sounds stop.
- [ ] Given sound cannot play, for example because the browser blocks it, then the game still
  works normally.

## Constraints

- Every event must stay understandable without sound.
- Sounds stay pleasant when several cars arrive close together.
- Generate the sounds for this project, and keep whatever generates them in the repository.
  Do not use recordings or sounds made by others.

## Out of scope

- Background music and engine noise.

## Open questions

- None. Depends on MG-032. The jingle also depends on MG-033.
