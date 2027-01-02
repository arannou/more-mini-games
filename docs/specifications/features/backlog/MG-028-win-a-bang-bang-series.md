# MG-028 — Win a Bang! Bang! series

**Status:** Backlog
**Priority:** TBD

## User story

As a player,
I want the matches each of us wins to be counted until one reaches three,
so that we can find out who is the best over several matches.

## Context

A match ends with a single hit, so players will often play several in a row. The score
is the number of matches won, such as "Red: 2 / Green: 1".

Sources: [Bang! Bang! design](../../../functional/mini-games/bang-bang.md) and
[decisions of 2027-01-02](../../../decisions/2027-01-02-bang-bang.md), questions 2, 3
and 5

## Acceptance criteria

- [ ] Given a series starts, then the score is 0 for Red and 0 for Green.
- [ ] Given a series is being played, then the number of matches won by each player is
  visible.
- [ ] Given a match ends, then the score of its winner goes up by one, including when
  the loser hit their own cannon.
- [ ] Given a match ends and nobody has three wins, when a player presses "Play again",
  then a new match starts and the score is kept.
- [ ] Given a new match starts in a series, then the player who lost the previous match
  shoots first.
- [ ] Given a player reaches three wins, then they are shown as the winner of the
  series, with the final score.
- [ ] Given a series is over, when a player presses "Play again", then a new series
  starts with both scores at 0.

## Constraints

- Each score is shown with the name of its player, not by color alone.

## Out of scope

- Keeping the score after the players quit the game.
- Points and high scores.

## Open questions

- Depends on MG-021.
- [Follow-up decisions](../../../decisions/2027-01-02-bang-bang-follow-up.md), question
  4, has a current choice that applies until it is answered.
