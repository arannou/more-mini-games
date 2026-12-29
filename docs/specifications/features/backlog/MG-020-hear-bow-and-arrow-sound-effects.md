# MG-020 — Hear Bow and Arrow sound effects

**Status:** Backlog
**Priority:** TBD

## User story

As a player,
I want to hear sounds when I shoot and hit targets,
so that the game feels livelier.

## Context

The game is silent, and its audio is turned off. The sound settings (MG-008) need
sounds to control.

## Acceptance criteria

- [ ] Given a level is being played, when an arrow is loaded, the bow is drawn or an
  arrow is shot, then a matching sound plays.
- [ ] Given an arrow pops a red balloon, then a pop is heard, and a different sound
  is heard for a yellow balloon.
- [ ] Given a level ends, then a sound tells winning from losing.
- [ ] Given an arrow pops several balloons, then each pop is heard without the sound
  becoming distorted.
- [ ] Given the menu opens or the page is hidden, then sounds stop.
- [ ] Given sound cannot play, for example because the browser blocks it, then the
  game still works normally.

## Constraints

- Every action must stay understandable without sound.
- Players must be able to mute the game, so deliver MG-008 before or with this
  story.
- Use only sounds whose license allows commercial use, since advertising is planned
  (MG-012), and record their source for the credits (MG-011).
- Keep the sound files small, and load them with the game, not with the collection.

## Out of scope

- Music.
- The mute and volume settings themselves (MG-008).

## Open questions

- Where do the sounds come from? Asked in the
  [decisions](../../../decisions/2026-12-29-level-3-and-sounds.md), question 2.
