---
description: Phaser 4 and TypeScript conventions for game scenes, rules, input, assets, and lifecycle.
applyTo: '**/*.ts'
---
# Phaser 4 + TypeScript Instructions

- Verify Phaser APIs against the installed package version and its types.
- Keep reusable game rules and state transitions independent from scenes when
  practical, so they can be tested without rendering.
- Keep scenes focused. Use the configured scene lifecycle and clean up
  listeners, timers, tweens, and subscriptions when they are no longer needed.
- Type scene data, events, configuration, and external values explicitly. Avoid
  `any` and unchecked casts.
- Follow the installed game configuration for renderer, scaling, assets, and
  physics; do not add a physics engine or change global settings by assumption.
- Keep asset identifiers and preload ownership consistent with existing
  project conventions.
- Treat pointer and keyboard input as user-facing behavior. Avoid hidden
  dependence on DOM focus or browser-only APIs inside game rules.
- Do not store authoritative game state only in display objects.
- Test rules and state transitions at the narrowest useful boundary. Use
  browser or device integration tests only when configured.
