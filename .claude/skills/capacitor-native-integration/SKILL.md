---
name: capacitor-native-integration
description: 'Build and validate Capacitor integrations for the Phaser 4 game app. Use for native plugins, permissions, iOS or Android lifecycle, app pause/resume, safe areas, keyboard, back navigation, and device smoke tests.'
---

# Capacitor Native Integration

Use this skill for native-platform features and mobile validation. Check the
installed Capacitor and plugin versions; do not assume the repository has
native projects or that all plugins support every platform.

## Workflow

1. Confirm the requested platforms and inspect Capacitor config, package
   scripts, plugin dependencies, and native folders.
2. Keep the core game behavior platform-independent and define a typed adapter
   for native-only capabilities.
3. Handle unsupported platforms and plugin failures explicitly.
4. Add only feature-required permissions, with a clear reason and appropriate
   user-facing timing.
5. Run configured web checks, then validate the configured native target using
   repository instructions.
6. Report the exact device/simulator/emulator and behavior exercised.

## Mobile checks

When relevant, verify:

- App launch and clean restart
- Pause/resume without duplicate game or plugin listeners
- Android back navigation and intended exit/menu behavior
- Safe-area layout, keyboard interaction, viewport resizing, and orientation
- Touch and pointer input
- Plugin denial, failure, or unavailable-platform behavior

## Gotchas

- **A plugin bridge does not guarantee platform support.** Verify its
  documented and installed implementations for each target.
- **The web build and native project can become out of sync.** Follow the
  configured build-then-sync workflow; do not manually patch generated output
  without understanding whether it is source-controlled.
- **Permissions are product behavior.** Never add permission declarations just
  to make a speculative integration compile.
- **A successful web test does not validate the native bridge.** Test native
  paths on the relevant target and state when this was not possible.
- **Never include signing secrets or provisioning data in changes.**
