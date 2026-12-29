# MG-003 — Play Bow and Arrow level 1

**Status:** Done
**Priority:** TBD

## User story

As a player,
I want to practice aiming and shooting at the level 1 balloons,
so that I can learn the Bow and Arrow gameplay.

## Context

Level 1 is described as a target-practice level with 15 red balloons, 15
arrows, rising targets, and a bonus for unused arrows.

Source: [Bow and Arrow design](../../../functional/mini-games/bow-and-arrow.md)

## Acceptance criteria

- [x] Given level 1 starts, then 15 red balloons appear in a horizontal row
  near the top and rise over time.
- [x] Given level 1 starts, then the player has 15 arrows and can see how many
  remain.
- [x] Given a balloon leaves the top of the play area, then it reappears at the
  bottom.
- [x] Given the player has an arrow, when they load it, draw the bow, adjust
  the archer's vertical position, and release, then an arrow is fired.
- [x] Given an arrow travels through more than one balloon, then it can pop
  each balloon it hits.
- [x] Given all 15 balloons are popped, then the level is completed and unused
  arrows earn bonus points.
- [x] Given the player runs out of arrows before popping all 15 balloons, then
  the level ends.
- [x] On a smartphone, the player can load, draw, adjust aim, and fire using
  touch input without a physical mouse.
- [x] On a smartphone, the game is shown in landscape, turning by itself when
  the phone is held upright.
- [x] On a smartphone, the thumb controls lie over the play area and are
  slightly transparent, with no border below the play area.

## Constraints

- Require the player to load another arrow after each shot.
- The remake must not depend on the original Windows-style interface.

## Out of scope

- Level 2 and later adventure levels.
- Persistent score history.

## Open questions

- What exact two-control touch layout should be used, and should it support
  one-thumb operation, two-thumb operation, or both? : left thumb moves the archer, and under the right thumb, there are two buttons, one small to load an arrown, one big to shoot (when button is pressed, it draws the bow and when the button is released it shoots) . Controls type (mouse or thumb) should be deducted from the device used.
- How is a shot aimed on touch screens while the bow is being drawn? see above
