# Bang! Bang! mini-game

This is a remake of the old game described below.

## Sources

- The owner's game description (PDF, in French), received on 2027-01-02. It is the
  reference for the remake, and every section below follows it unless it says otherwise.
- [Bang! Bang! on Classic Reload](https://classicreload.com/bang-bang.html), the page the
  description refers to.
- [Bang! Bang! on Classic DOS Games](https://classicdosgames.com/game/Bang!_Bang!.html) and
  [on MobyGames](https://www.mobygames.com/game/bang-bang), used to check it.

## Concept

Bang! Bang! is a turn-based artillery game. Two tanks face each other on hilly,
destructible terrain. Each player sets up a shot to reach the other tank, allowing for the
relief and the wind. The goal is to bring the other tank's hit points down to zero.

The game rewards precision, anticipation and a feel for how the projectile flies.

## Gameplay

### Terrain

The terrain is part of the gameplay, not only scenery. It is an uneven relief of hills and
valleys, generated for each game. The tanks stand on opposite sides. Explosions can dig
craters, which changes the possible shots.

### Tanks

Each player controls one tank. A tank has a position on the relief, hit points, and a
barrel that turns independently of its body.

### Shooting

| Setting | Effect                                                         |
| ------- | -------------------------------------------------------------- |
| Angle   | Sets the vertical direction of the shot                        |
| Power   | Sets the starting speed of the projectile, and so its range    |

The projectile follows a ballistic curve, bent by gravity and wind.

### Wind

The wind has a direction, left or right, and a strength. Both can change during the game.
It pushes the projectile the way it blows, and a strong wind makes a shot harder to
predict. The player sees the wind before shooting.

### Explosions and damage

A projectile explodes when it touches the terrain or a tank. The size and strength of the
explosion depend on the weapon. An explosion can:

- take hit points from a tank;
- destroy part of the terrain and leave a crater;
- change the relief and the lines of fire;
- expose a tank, or protect it.

### Weapons

| Type           | Behaviour                                          |
| -------------- | -------------------------------------------------- |
| Standard shell | Standard damage and explosion                      |
| Powerful shell | Larger explosion                                   |
| Light shell    | Smaller explosion, for a more precise hit          |
| Special weapon | A particular effect, possibly with limited uses    |

The description presents these as functional categories, to be confirmed in the original
game.

## Course of a game

1. **Setup**: the terrain is generated, the tanks are placed and their hit points are set.
2. **Aiming**: the player checks the wind, may choose a weapon, then sets angle and power.
3. **Shot**: the projectile is launched and follows its curve.
4. **Impact**: the explosion happens, damage is applied and the terrain changes if needed.
5. **Change of player**: the turn passes to the opponent, and the wind may change.
6. **End**: the game ends when a tank has no hit points left. The other player wins.

## Information shown during a game

| Information     | Use                                  |
| --------------- | ------------------------------------ |
| Active player   | Know whose turn it is                |
| Hit points      | Follow the state of each tank        |
| Wind            | Know its direction and strength      |
| Angle           | Show and set the barrel's direction  |
| Power           | Show and set the shot's strength    |
| Selected weapon | Know which projectile will be used   |

## What the sources disagree on

- **Hit points**: in the owner's description, tanks have hit points. MobyGames says the
  first hit wins. The remake uses hit points.
- **Weapons**: the description and Classic Reload list several. The two other pages mention
  only a cannon and its cannonballs. The remake has several.
- **Opponent**: the description speaks of two players only. Classic DOS Games says the
  original can also be played against the computer. This is an open question.

## Differences for the remake

- As in Bow and arrow, the look is modern instead of the classic Windows style.
- The game is playable on a smartphone, in landscape, as Bow and arrow is.

The rules still to be settled are in the
[decisions of 2027-01-02](../../decisions/2027-01-02-bang-bang.md).

## Stories

- [MG-021](../../specifications/features/backlog/MG-021-play-a-bang-bang-duel.md): play a
  two-player duel.
- [MG-022](../../specifications/features/backlog/MG-022-destroy-the-bang-bang-terrain.md):
  destroy the terrain.
- [MG-023](../../specifications/features/backlog/MG-023-allow-for-wind-in-bang-bang.md):
  allow for the wind.
- [MG-024](../../specifications/features/backlog/MG-024-choose-a-bang-bang-shell.md): choose
  a shell.
- [MG-025](../../specifications/features/blocked/MG-025-use-a-bang-bang-special-weapon.md):
  use a special weapon (blocked until its effect is chosen).
- [MG-026](../../specifications/features/backlog/MG-026-play-bang-bang-with-a-keyboard.md):
  play with a keyboard.
