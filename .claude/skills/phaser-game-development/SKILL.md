---
name: phaser-game-development
description: 'Implement and test Phaser 4 gameplay in TypeScript. Use for scenes, game rules, input, assets, rendering, physics configuration, and Phaser lifecycle bugs in this repository.'
---

# Phaser Game Development

Use this skill for gameplay and Phaser integration work. Follow repository
conventions and verify APIs against the installed Phaser 4 package.

## Workflow

1. Identify the game flow and acceptance criteria.
2. Inspect the scene, game configuration, relevant assets, and existing tests.
3. Find the smallest behavior boundary: pure rule/state logic, scene behavior,
   or rendered interaction.
4. Implement using explicit types and the installed Phaser APIs.
5. Add focused tests and run the project's configured checks.
6. Report any browser/device coverage limits.

## Core practices

- Keep rules and progression logic independent of `Phaser.Scene` where
  practical.
- Let scenes own their display objects, input, timers, tweens, and event
  subscriptions; clean up at the correct scene lifecycle boundary.
- Use configured scene transitions and pass only the data the next scene
  needs.
- Keep durable game state out of sprites and other presentation objects.
- Follow the existing asset loading and naming patterns.
- Do not assume physics, a renderer option, an input plugin, or a particular
  scale mode is enabled.
- Provide keyboard or accessible HTML alternatives for essential actions when
  the game experience permits.

## Gotchas

- **Check the installed major version.** Do not copy Phaser 3 snippets into
  Phaser 4 work without confirming that the API still exists.
- **Scenes can restart or shut down more than once.** Avoid registering
  duplicate global listeners and make cleanup safe.
- **Browser rendering tests are not native validation.** Capacitor webviews,
  safe areas, touch, app suspension, and plugins need their own target checks.
- **Avoid arbitrary delays in tests.** Wait for observable game state or use
  the test runner's supported clock facilities.

## Testing

Prefer unit tests for deterministic game rules and state transitions. Use
Phaser integration or browser tests only when the repository has a configured
runner and a stable way to initialize the game. Keep tests independent of
randomness, frame timing, and device-specific rendering unless those are the
behavior under test.
