# MG-032 — Guide trains to their stations

**Status:** Backlog
**Priority:** TBD

## User story

As a player,
I want to change the switches in front of moving trains,
so that I can bring each train to the station of its color.

## Context

This story is the first playable version of Train of Thought: one round of level 1. The other
Train of Thought stories build on it.

Sources: [Train of Thought design](../../../functional/mini-games/train-of-thought.md) and
[open decisions](../../../decisions/2027-01-02-train-of-thought.md)

## Acceptance criteria

- [ ] Given the game collection is open, then Train of Thought has an icon and a detail page
  with its title, an in-game picture, a synopsis, its controls, its high scores and a Play
  action.
- [ ] Given a round starts, then a network is shown with an entrance, switches and 3 stations
  of different colors, and each switch shows its current direction.
- [ ] Given any station, then a route of tracks and switches leads to it from the entrance.
- [ ] Given several rounds are started, then their networks are not all the same.
- [ ] Given a round is being played, then trains enter one after the other, each with the color
  of one of the stations, and move without any action from the player.
- [ ] Given a train is still on the network, then another train can enter.
- [ ] Given a switch, when the player clicks or taps it, then it points to its other direction
  and stays there until the next click or tap.
- [ ] Given a train reaches a switch, then it follows the direction set at that moment.
- [ ] Given a train has already passed or is passing through a switch, when the player changes
  it, then the path of that train does not change.
- [ ] Given a train arrives at the station of its color, then the arrival is shown as correct
  and the score goes up by 100 points.
- [ ] Given a train arrives at another station, then the arrival is shown as a mistake, the
  number of mistakes goes up by one and the score does not change.
- [ ] Given a round is being played, then the level, the score, the mistakes and the number of
  trains remaining are visible.
- [ ] Given the 15 trains of the round have all arrived, then the round ends and shows the
  score, the trains brought to the right station and the mistakes, with a "Play again"
  button.
- [ ] Given a round has ended with points, then its score is recorded for the high scores of the
  game.
- [ ] Given a game is being played, then an in-game menu stops the trains and lets the player
  resume, or quit with a confirmation.
- [ ] Given the app is hidden during a round, then the trains stop until the player resumes.
- [ ] Given the game is played on a smartphone, then it is shown in landscape and every action
  can be done by touch.
- [ ] Given the game is played on a computer, then every action can be done with a mouse.

## Constraints

- Trains, stations and correct or wrong arrivals must not be told apart by color alone.
- The whole network stays visible at every supported screen shape.
- Switches are large enough and far enough apart to be tapped with a thumb.
- Trains never overlap or block each other.
- Use pictures made for this project, not those of Lumosity.

## Out of scope

- Other levels (MG-033), two-color trains (MG-034) and a changing pace (MG-035).
- Keyboard controls and sounds, until the owner decides.

## Open questions

- [Decisions](../../../decisions/2027-01-02-train-of-thought.md), questions 1, 3, 4, 6, 7, 8 and 9. The
  criteria follow the suggestions and change if the answers do.
