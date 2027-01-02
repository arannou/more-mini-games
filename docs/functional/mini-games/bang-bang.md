# Bang! Bang! mini-game

This is a remake of the old game described below.

## Sources

When they differ, the first source in this list wins.

1. The owner's answers and screenshots of 2027-01-02, in the
   [decisions](../../decisions/2027-01-02-bang-bang.md).
2. The owner's game description (PDF, in French), received on 2027-01-02.
3. [Bang! Bang! on Classic Reload](https://classicreload.com/bang-bang.html), the page the
   description refers to, and
   [on Classic DOS Games](https://classicdosgames.com/game/Bang!_Bang!.html) and
   [MobyGames](https://www.mobygames.com/game/bang-bang), used to check it.

The PDF describes tanks with hit points and several weapons. The owner's answers replace
this with fixed cannons, a single hit to win, and one type of shell.

## Concept

Bang! Bang! is a turn-based artillery game. Two fixed cannons, Red and Green, face each
other across hilly, destructible terrain. One person plays against the computer, or two
people play on the same device. Each player sets up a shot to hit the other
cannon, allowing for the relief and the wind.

The game rewards precision, anticipation and a feel for how the shell flies.

## Words used

- A **match** ends when a cannon is destroyed.
- A **series** is several matches. The first player to win three matches wins the series.

## Gameplay

### Terrain

The terrain is part of the gameplay, not only scenery. It is an uneven relief of hills and
valleys, generated for each match. Explosions dig craters, which changes the possible
shots. A small piece of ground under each cannon can never be destroyed.

### Cannons

Each player has one cannon, fixed at one end of the play area. Its barrel turns to set the
direction of the shot. The cannons are too far apart to be hit by the same shot.

A direct hit destroys a cannon. There are no hit points. In the original, a destroyed
cannon becomes a burning heap of rubble with a tattered flag:

![Burning rubble and a tattered flag where a cannon stood, with two craters beside it](./bang-bang-images/original-destroyed-cannon.png)

### Aiming

| Setting  | Effect                                                 |
| -------- | ------------------------------------------------------ |
| Angle    | Sets the vertical direction of the shot                |
| Velocity | Sets the starting speed of the shell, and so its range |

In the remake, the angle goes from 0° (flat) to 90° (straight up), always towards the
opponent, and the velocity from 50 to 300. A match starts at 45° and 100, which falls
short.

The PDF calls velocity "power". The fire control of the original is the model for the
remake:

![Green cannon fire control: angle 45.00 and velocity 168.0, each with plus and minus buttons, a choice of step between 0.1, 1 and 10, and a Fire button](./bang-bang-images/original-fire-control.png)

- The title names the active cannon, and the panel shows its color.
- Angle and velocity each have a value, a plus button and a minus button.
- The step, 0.1, 1 or 10, sets how much one press changes the value.
- A large "Fire!" button shoots.

The shell follows a ballistic curve, bent by gravity and wind.

### Wind

The wind has a direction, left or right, and a strength. It changes for each match and
stays the same during a match. It pushes the shell the way it blows, and the player sees it
before shooting.

### Shell

There is only one type of shell for now. It explodes when it touches the terrain or a
cannon. Other shells (MG-024) and a special weapon (MG-025) are postponed.

## Course of a game

1. **Setup**: the terrain and the wind are generated, and the cannons are placed.
2. **Aiming**: the player checks the wind, then sets angle and velocity.
3. **Shot**: the shell is launched and follows its curve.
4. **Impact**: the shell explodes. It digs a crater in the ground, or destroys a cannon.
5. **Change of player**: if no cannon was hit, the turn passes to the opponent.
6. **End of the match**: the owner of the destroyed cannon loses, even if they hit it
   themselves. The other player gains one match.
7. **Next match**: "Play again" starts a new match and keeps the count of matches won. At
   three wins, the series is over.

## Information shown during a game

| Information   | Use                                            |
| ------------- | ---------------------------------------------- |
| Active player | Know whose turn it is                          |
| Matches won   | Follow the series, such as "Red: 2 / Green: 3" |
| Wind          | Know its direction and strength                |
| Angle         | Show and set the barrel's direction            |
| Velocity      | Show and set the shell's starting speed        |
| Step          | Know how much each press changes a value       |

There are no points, so Bang! Bang! has no high scores and its page shows no score history.

## Sounds

A sound plays when a cannon fires, when a shell hits the ground and when a cannon explodes.
A short jingle plays for a win.

## Options of the original

The original has a configuration window with the hit accuracy (fine, medium or coarse), and
options for wind, craters ("divots") and a single player:

![Configuration window: hit accuracy set to medium, wind and divots on, one player off](./bang-bang-images/original-configuration.png)

Whether the remake offers these options is an
[open question](../../decisions/2027-01-02-bang-bang-follow-up.md).

## Differences for the remake

- As in Bow and arrow, the look is modern instead of the classic Windows style.
- The game is playable on a smartphone, in landscape, as Bow and arrow is.
- In a web browser, the game is played with the mouse. Unlike Bow and arrow, it cannot be
  played with a keyboard.

## Stories

- [MG-021](../../specifications/features/done/MG-021-play-a-bang-bang-duel.md): play a
  two-player duel.
- [MG-022](../../specifications/features/backlog/MG-022-destroy-the-bang-bang-terrain.md):
  destroy the terrain.
- [MG-023](../../specifications/features/backlog/MG-023-allow-for-wind-in-bang-bang.md):
  allow for the wind.
- [MG-024](../../specifications/features/blocked/MG-024-choose-a-bang-bang-shell.md): choose
  a shell (postponed).
- [MG-025](../../specifications/features/blocked/MG-025-use-a-bang-bang-special-weapon.md):
  use a special weapon (postponed).
- [MG-027](../../specifications/features/backlog/MG-027-hear-bang-bang-sound-effects.md):
  hear sound effects.
- [MG-028](../../specifications/features/backlog/MG-028-win-a-bang-bang-series.md): win a
  series of matches.
- [MG-029](../../specifications/features/backlog/MG-029-play-bang-bang-against-the-computer.md):
  play alone against the computer.
