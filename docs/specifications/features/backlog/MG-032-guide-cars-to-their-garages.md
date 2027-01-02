# MG-032 — Guide cars to their garages

**Status:** Backlog
**Priority:** TBD

## User story

As a player,
I want to change the junctions in front of moving cars,
so that I can bring each car to the garage of its color.

## Context

This story is the first playable version of Train of Thought: one round of level 1. The other
Train of Thought stories build on it. In this remake, cars and garages replace the trains and
stations of the original, and "Train of Thought" is only a working name.

Sources: [Train of Thought design](../../../functional/mini-games/train-of-thought.md) and
[decisions](../../../decisions/2027-01-02-train-of-thought.md)

## Acceptance criteria

- [ ] Given the game collection is open, then Train of Thought has an icon and a detail page
  with its title, an in-game picture, a synopsis, its controls, its high scores and a Play
  action.
- [ ] Given a round starts, then a network is shown with an entrance, junctions and 3 garages
  of different colors, and each junction shows its current direction.
- [ ] Given any garage, then a route of roads and junctions leads to it from the entrance.
- [ ] Given several rounds are started, then their networks are not all the same.
- [ ] Given a round is being played, then cars enter one after the other, each with the color
  of one of the garages, and move without any action from the player.
- [ ] Given a car is still on the network, then another car can enter.
- [ ] Given a junction, when the player clicks or taps it, then it points to its other direction
  and stays there until the next click or tap.
- [ ] Given a car reaches a junction, then it follows the direction set at that moment.
- [ ] Given a car has already passed or is passing through a junction, when the player changes
  it, then the path of that car does not change.
- [ ] Given a car arrives at the garage of its color, then the arrival is shown as correct
  and the score goes up by 100 points.
- [ ] Given a car arrives at another garage, then the arrival is shown as a mistake, the
  number of mistakes goes up by one and the score does not change.
- [ ] Given a round is being played, then the level, the score, the mistakes and the number of
  cars remaining are visible.
- [ ] Given the 15 cars of the round have all arrived, then the round ends and shows the
  score, the cars brought to the right garage and the mistakes, with a "Play again"
  button.
- [ ] Given a round has ended with points, then its score is recorded for the high scores of the
  game.
- [ ] Given a game is being played, then an in-game menu stops the cars and lets the player
  resume, or quit with a confirmation.
- [ ] Given the app is hidden during a round, then the cars stop until the player resumes.
- [ ] Given the game is played on a smartphone, then it is shown in landscape and every action
  can be done by touch.
- [ ] Given the game is played on a computer, then every action can be done with a mouse.

## Constraints

- Cars, garages and correct or wrong arrivals must not be told apart by color alone.
- The whole network stays visible at every supported screen shape.
- Junctions are large enough and far enough apart to be tapped with a thumb.
- Cars never overlap or block each other.
- Use pictures made for this project, not those of Lumosity.

## Out of scope

- Other levels (MG-033), two-color cars (MG-034) and a changing pace (MG-035).
- Keyboard controls: the owner chose mouse and touch only.
- Sounds (MG-037).

## Open questions

- The name of the game: [decisions](../../../decisions/2027-01-02-train-of-thought.md),
  question 9.
