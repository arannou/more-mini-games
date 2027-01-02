# MG-025 — Use a Bang! Bang! special weapon

**Status:** Blocked
**Priority:** TBD

## User story

As a player,
I want to fire a special weapon with its own effect,
so that I can surprise my opponent at a key moment.

## Context

The description lists a special weapon with a particular effect and possibly limited
uses, without saying what the effect is.

Source: [Bang! Bang! design](../../../functional/mini-games/bang-bang.md)

## Acceptance criteria

- [ ] Given it is a player's turn and they have a special weapon left, then they can
  select it like a shell.
- [ ] Given the special weapon is fired, then its effect is visibly different from that
  of the three shells.
- [ ] Given the special weapon has limited uses, then the number left is visible, and it
  cannot be selected when none is left.

## Constraints

- Both players have the same special weapon and number of uses.

## Out of scope

- More than one special weapon.

## Open questions

- Blocked: the effect and the number of uses are not defined. An answer to question 10
  of the [decisions of 2027-01-02](../../../decisions/2027-01-02-bang-bang.md) is
  needed; then add its effect to the acceptance criteria and move this story to the
  backlog.
- Depends on MG-024.
