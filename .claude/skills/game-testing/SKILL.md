---
name: game-testing
description: 'Create or review focused tests for Phaser 4 + TypeScript games. Use for game rules, state transitions, scene behavior, input, and browser or mobile game validation.'
---

# Game Testing

Choose the narrowest test boundary that proves the requested behavior. Follow
the test runner and conventions already present in the repository.

## Workflow

1. Identify whether the behavior belongs to pure game rules, a Phaser scene,
   the web shell, or a Capacitor integration.
2. Prefer deterministic unit tests for rules and state transitions.
3. Use scene, browser, or native tests only when the project has the required
   harness configured.
4. Drive behavior through public inputs and assert observable results.
5. Run the smallest relevant configured test command and report its result.

## Practices

- Keep tests focused on one user-visible or domain behavior.
- Avoid asserting Phaser internals unless that internal contract is the
  subject of the test.
- Control randomness, clocks, and external services with the project's
  existing test helpers.
- Avoid fixed sleeps. Wait for an observable state change or use supported
  fake-clock facilities.
- Clean up game instances, event handlers, timers, and browser resources after
  tests.
- Keep browser/WebView tests distinct from native plugin verification.
- Do not add a test framework or headless renderer without confirming the
  project's needs and asking when it is a significant dependency decision.

## Reporting

Name the exact command and target used. State clearly whether evidence came
from unit tests, a browser, a simulator, an emulator, or a physical device.
