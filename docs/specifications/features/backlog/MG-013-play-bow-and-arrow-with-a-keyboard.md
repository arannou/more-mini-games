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
question 6, and
[decisions of 2026-12-29](../../../decisions/2026-12-29-levels-and-keyboard.md),
question 2, and
[later decisions of the same day](../../../decisions/2026-12-29-ci-builds-and-keyboard-menu.md),
question 1

## Acceptance criteria

- [ ] Given a level is being played, when the player holds the Up or Down
  arrow key, then the archer moves that way until the key is released or the edge is
  reached.
- [ ] Given no arrow is loaded, when the player presses R, then an arrow is
  loaded.
- [ ] Given an arrow is loaded, when the player holds Space, then the bow is
  drawn, and when Space is released, then the arrow is fired.
- [ ] Given the bow is drawn, when the player presses the Up or Down arrow
  key, then the archer moves while the bow stays drawn.
- [ ] Given a level is being played, when the player presses M or Escape, then the
  menu opens.
- [ ] Given the bow is drawn with the keyboard, when the menu opens or the
  window loses focus, then no arrow is fired and no key stays held.
- [ ] Given the game's detail page is open, then the keyboard controls are
  explained.

## Constraints

- Mouse and touch controls keep working as they do now.
- Space opens the menu today. It now shoots instead, so M and Escape
  replace it, and the controls shown on the detail page must change to match.
- Escape keeps closing the menu when it is open.
- Space must keep pressing the focused button in menus and dialogs, without
  shooting.

## Out of scope

- Letting the player change the keys.
- Game controllers.

## Open questions

- None
