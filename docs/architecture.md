# Architecture Notes

## Current repository state

The repository does not yet contain application code or a Capacitor project.
This document records intended boundaries, not a claim about implemented
modules. Follow actual code and configuration once the app is scaffolded.

## Runtime layers

```text
Accessible web shell
        |
Game/application coordination
        |
Phaser scenes and presentation
        |
Typed game rules and state
        |
Platform adapters (web storage / Capacitor plugins)
```

### Game rules

Represent rules, progression, scoring, and validation as typed functions or
small domain services where possible. Keep these independent from Phaser
objects and native plugins so they can be tested without starting a renderer.
Persist only the state the product needs, and validate loaded values before
using them.

### Phaser presentation

Use scenes to own game flow and presentation. Keep scene responsibilities
cohesive and pass dependencies through explicit constructors, scene data, or
project conventions instead of hidden global state. A scene should dispose of
its input listeners, timers, tweens, and event subscriptions at the lifecycle
boundary where they are no longer needed.

Use the Phaser version and APIs present in the dependency manifest. Physics,
scale mode, renderer options, and asset loading strategy are configuration
decisions; do not assume defaults are suitable for every game.

### Web shell

Use the web shell for navigation, settings, dialogs, and controls that benefit
from semantic HTML, keyboard support, or assistive technology. Keep canvas
interaction available to touch and keyboard where the game design permits.
Coordinate shell and Phaser state through a small typed interface rather than
reaching into scene internals.

### Native platform adapters

Keep Capacitor plugin calls at the application boundary. Game rules should not
depend directly on `@capacitor/*` packages. Handle unsupported web runtimes and
plugin errors explicitly. Add permission declarations only for a feature that
requires them and explain the purpose to users.

## Lifecycle and resilience

- Treat app backgrounding, resume, orientation changes, and Android back
  navigation as explicit lifecycle events.
- Pause or resume gameplay according to the active game state; avoid duplicate
  listeners when a scene or app resumes.
- Design layout for small screens, safe areas, touch targets, and changing
  viewport dimensions.
- Make save operations resilient to interrupted app sessions; do not promise
  cloud or cross-device synchronization unless it is implemented.

## Verification

Test pure game rules and state transitions with the project's configured test
runner. Test Phaser integration at the narrowest boundary supported by the
repository. Validate browser behavior separately from native plugin behavior;
use an emulator, simulator, or device for native-only paths when configured.
