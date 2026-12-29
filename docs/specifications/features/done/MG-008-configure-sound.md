# MG-008 — Configure sound

**Status:** Done
**Priority:** TBD

## User story

As a player,
I want to configure game sound,
so that I can play with audio settings that suit me.

## Context

The product overview lists sound settings.

Source: [Product overview](../../../functional/product.md)

## Acceptance criteria

- [x] Given the player opens settings, then sound settings are available.
- [x] Given the player changes a supported sound setting, then it affects
  audio playback as described by that setting.

## Constraints

- Sound must not be required to understand essential game actions.

## Out of scope

- Adding new music or sound effects to a mini-game. The sounds of Bow and arrow are
  in MG-020.

## Answered questions

- Which controls are required (for example, mute, master volume, music, or
  effects)? mute and one volume slider
- Should sound preferences persist between app launches? yes, on the device
