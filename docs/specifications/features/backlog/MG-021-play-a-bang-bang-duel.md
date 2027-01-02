# MG-021 — Play a Bang! Bang! duel

**Status:** Backlog
**Priority:** TBD

## User story

As a player,
I want to fight another tank by setting the angle and power of my shots,
so that I can win a duel through precision and anticipation.

## Context

Bang! Bang! is a turn-based artillery game between two tanks on hilly terrain. This
story is the first playable version, which the other Bang! Bang! stories build on.

Source: [Bang! Bang! design](../../../functional/mini-games/bang-bang.md)

## Acceptance criteria

- [ ] Given the game collection is open, then Bang! Bang! has an icon and a detail page
  with its title, an in-game picture, a synopsis, its controls and a Play action.
- [ ] Given a game starts, then a terrain of hills and valleys is generated, the two
  tanks stand on it on opposite sides, and both have full hit points.
- [ ] Given two games are started, then their terrains are different.
- [ ] Given a game is being played, then the active player, the hit points of each tank,
  the angle and the power are visible.
- [ ] Given it is a player's turn, when they change the angle, then the barrel of their
  tank turns to match and the tank's body does not.
- [ ] Given the angle is unchanged, when a shot is fired with more power, then the
  projectile leaves faster.
- [ ] Given a player fires, then the projectile follows a curve bent by gravity, and no
  other shot can be fired until the turn ends.
- [ ] Given a projectile touches the terrain or a tank, then it explodes there, and a
  tank within the explosion loses hit points.
- [ ] Given a projectile leaves the play area by the left or right side, then the shot
  is a miss.
- [ ] Given a shot is over and both tanks have hit points left, then the turn passes to
  the other player.
- [ ] Given a tank has no hit points left, then the game ends, the other player is shown
  as the winner, and a new game can be started.
- [ ] Given a game is being played, then an in-game menu lets the player quit, with a
  confirmation.
- [ ] Given the game is played on a smartphone, then it is shown in landscape and every
  action can be done by touch.
- [ ] Given the game is played on a computer, then every action can be done with a
  mouse.

## Constraints

- The terrain must never make it impossible for one tank to hit the other.
- The active player and the two tanks must not be told apart by color alone.
- The whole terrain and both tanks stay visible at every supported screen shape.

## Out of scope

- Craters (MG-022), wind (MG-023) and the choice of weapon (MG-024 and MG-025).
- Keyboard controls (MG-026).
- Online play.

## Open questions

- See the [decisions of 2027-01-02](../../../decisions/2027-01-02-bang-bang.md),
  questions 1 to 6.
