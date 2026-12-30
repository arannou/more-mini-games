# MG-019 — Play Bow and Arrow level 3

**Status:** Done
**Priority:** TBD

## User story

As a player,
I want to free butterflies from bouncing bubbles,
so that I discover a new challenge after the two practice levels.

## Context

Level 3, "Bouncing Bubbles", is the first adventure level of the original game.
Before this story, the game ended after level 2.

Sources: [Bow and Arrow design](../../../functional/mini-games/bow-and-arrow.md) and
[decisions of 2026-12-29](../../../decisions/2026-12-29-level-3-and-sounds.md),
question 1

## Acceptance criteria

- [x] Given the player wins level 2, when they press "Next level", then level 3
  starts with the score carried over and 15 arrows.
- [x] Given level 3 starts, then 15 butterfly bubbles appear, each at a random
  height inside the play area.
- [x] Given level 3 is being played, then butterfly bubbles move up and down at
  the same speed, and bounce off the top and bottom of the play area.
- [x] Given an arrow hits a bubble, then the bubble disappears, its butterfly flies
  away diagonally to the top right, and the score goes up by 30 points.
- [x] Given every bubble is popped, when the last butterfly has flown out of sight,
  then the level is won, with a bonus of 10 points per arrow left.
- [x] Given no arrow is left or flying and a bubble remains, then the level is lost.
- [x] Given the level is played by mouse or touch, then the controls work as in the
  earlier levels.

## Constraints

- Bubbles never overlap each other.
- An arrow passes through every bubble in its path, as with balloons.
- The level must stay playable at every supported screen shape.

## Out of scope

- Level 4 and later.
- Retrying a lost level (MG-014) and keyboard controls (MG-013).

## Open questions

- None
