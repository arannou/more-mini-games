# MG-038 — Turn on the color-blind mode

**Status:** Backlog
**Priority:** TBD

## User story

As a color-blind player,
I want to turn on a color-blind mode in the settings,
so that I can match cars and garages without relying on their colors.

## Context

In Right Garage, the color of a car gives its destination. Some players cannot tell all the
colors apart. The display settings of the collection already exist (MG-007).

Sources: [Right Garage design](../../../functional/mini-games/right-garage.md) and
[decisions](../../../decisions/2027-01-02-right-garage.md), question 10

## Acceptance criteria

- [ ] Given the player opens the display settings, then a color-blind mode can be turned on
  or off, with a short explanation of what it does.
- [ ] Given the player has never changed this setting, then the mode is off.
- [ ] Given the mode is on, when a round of Right Garage is played, then each color has its own
  symbol, shown on its garage and on its cars.
- [ ] Given the mode is on, when a car or a garage has two colors, then it shows the symbols of
  both.
- [ ] Given the mode is off, then cars and garages show no symbol.
- [ ] Given the mode is changed, then the rules, the pace and the points stay the same.
- [ ] Given the player comes back later on the same device, then their choice is kept.
- [ ] Given the player deletes their game data in the settings, then the mode is off again.

## Constraints

- The symbols stay recognizable on a moving car, on the smallest supported smartphone.
- With the mode on, every level can be completed without telling any color apart.

## Out of scope

- Changing the look of the other games.
- Keeping the choice from one device to another.

## Open questions

- None. Depends on MG-032. The symbols of two-color cars also depend on MG-034.
