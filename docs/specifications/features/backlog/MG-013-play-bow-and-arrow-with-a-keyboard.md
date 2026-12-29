# MG-013 — Play Bow and Arrow with a keyboard

**Status:** Backlog
**Priority:** Low

## User story

As a player who uses a keyboard,
I want to load, draw, aim and shoot with keys,
so that I can play Bow and Arrow without a mouse or a touch screen.

## Context

The game can only be played with a mouse or by touch. The keyboard opens and
operates the menus, but cannot aim or shoot.

Source: [Decisions of 2026-12-28](../../../decisions/2026-12-28-first-playable-slice.md),
question 6

## Acceptance criteria

- [ ] Given a level is being played, when the player holds the up or down key,
  then the archer moves that way until the key is released or the edge is
  reached.
- [ ] Given no arrow is loaded, when the player presses the load key, then an
  arrow is loaded.
- [ ] Given an arrow is loaded, when the player holds the shoot key, then the
  bow is drawn, and when the key is released, then the arrow is fired.
- [ ] Given the bow is drawn, when the player presses the up or down key, then
  the archer moves while the bow stays drawn.
- [ ] Given the bow is drawn with the keyboard, when the menu opens or the
  window loses focus, then no arrow is fired and no key stays held.
- [ ] Given the game's detail page is open, then the keyboard controls are
  explained.

## Constraints

- Mouse and touch controls keep working as they do now.
- Space already opens the menu.

## Out of scope

- Letting the player change the keys.
- Game controllers.

## Open questions

- Which keys should load and shoot?
