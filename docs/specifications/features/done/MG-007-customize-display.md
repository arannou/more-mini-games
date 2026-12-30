# MG-007 — Customize the display

**Status:** Done
**Priority:** TBD

## User story

As a player,
I want to customize display settings,
so that the collection is comfortable for me to use.

## Context

The product overview lists display customization under settings.

Source: [Product overview](../../../functional/product.md)

## Acceptance criteria

- [x] Given the player opens settings, then display customization options are
  available.
- [x] Given the player changes a supported display option, then the change is
  applied to the relevant collection interface.

## Constraints

- Keep essential controls readable and usable at supported screen sizes.

## Out of scope

- Changing the visual style of an individual mini-game unless that game
  supports the setting.

## Answered questions

- Which display options are supported (for example, theme, text size, or
  contrast)? main screen light or dark theme
- Should these preferences persist between app launches and devices? between app
  launches, but not across devices

## Open questions

- Which theme applies before the player has chosen one? Light for now; see the
  [decisions of 2026-12-30](../../../decisions/2026-12-30-display-theme.md).
