# MG-021 — Play a Bang! Bang! duel

**Status:** Backlog
**Priority:** TBD

## User story

As a player,
I want to fire at my opponent's cannon by setting the angle and velocity of my shots,
so that I can win a match through precision and anticipation.

## Context

Bang! Bang! is a turn-based artillery game between two fixed cannons on hilly terrain.
Two players share one device. This story is the first playable version, which the other
Bang! Bang! stories build on.

Sources: [Bang! Bang! design](../../../functional/mini-games/bang-bang.md) and
[decisions of 2027-01-02](../../../decisions/2027-01-02-bang-bang.md), questions 1 to 6
and 11

## Acceptance criteria

- [ ] Given the game collection is open, then Bang! Bang! has an icon and a detail page
  with its title, an in-game picture, a synopsis, its controls and a Play action.
- [ ] Given a match starts, then a terrain of hills and valleys is generated, with a red
  cannon at one end and a green cannon at the other.
- [ ] Given two matches are started, then their terrains are different.
- [ ] Given it is a player's turn, then a fire control names their cannon and shows its
  angle, its velocity, the step and a "Fire!" button.
- [ ] Given a step of 0.1, 1 or 10 is selected, when the player presses plus or minus
  next to the angle or velocity, then that value changes by the step, within its limits.
- [ ] Given the angle changes, then the barrel of the active cannon turns to match.
- [ ] Given the angle is unchanged, when a shot is fired with more velocity, then the
  shell leaves faster.
- [ ] Given a player fires, then the shell follows a curve bent by gravity, and no other
  shot can be fired until the turn ends.
- [ ] Given a shell touches the terrain, then it explodes there and both cannons are
  unharmed.
- [ ] Given a shell leaves the play area by the left or right side, then the shot is a
  miss.
- [ ] Given a shot has hit no cannon, then the turn passes to the other player.
- [ ] Given a player's second or later turn in a match, then their fire control shows
  the angle and velocity of their last shot.
- [ ] Given a shell hits a cannon, then that cannon is visibly destroyed and the match
  ends.
- [ ] Given a player hits the other cannon, then they win the match. Given they hit
  their own, then the other player wins.
- [ ] Given a match has ended, then the winner is shown and a "Play again" button starts
  a new match.
- [ ] Given a game is being played, then an in-game menu lets the player quit, with a
  confirmation.
- [ ] Given the game is played on a smartphone, then it is shown in landscape and every
  action can be done by touch.
- [ ] Given the game is played on a computer, then every action can be done with a
  mouse.

## Constraints

- The cannons never move, and no shot can hit both.
- The terrain must never make it impossible for one cannon to hit the other.
- The active player and the two cannons must not be told apart by color alone.
- The whole terrain and both cannons stay visible at every supported screen shape, and
  the fire control does not hide the cannons.
- There are no points, so the detail page shows no score history.

## Out of scope

- Craters (MG-022) and wind (MG-023).
- Counting the matches won (MG-028).
- Other weapons (MG-024 and MG-025).
- Keyboard controls: the owner chose mouse and touch only.
- Sounds (MG-027).
- Playing against the computer (MG-029) or online.

## Open questions

- [Follow-up decisions](../../../decisions/2027-01-02-bang-bang-follow-up.md), questions
  3 to 5, have a current choice that applies until they are answered.
