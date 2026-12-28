---
description: Guide a manual Capacitor smoke test on an already configured target.
---
Target platform and scenario: $ARGUMENTS

1. Confirm the requested target (web, Android, or iOS) and verify that the
   platform project and required SDK/device are configured. If they are not,
   report the exact blocker instead of creating a project or installing tools.
2. Read the package scripts, Capacitor configuration, and available platform
   instructions. Use only commands that exist in this repository.
3. For a configured native target, verify the web build succeeds before
   syncing the configured platform. Do not run signing, publishing, or
   deployment steps.
4. Exercise the requested flow and check startup, touch input, layout and safe
   areas, orientation/resize, pause/resume, back navigation where relevant,
   offline/error behavior where relevant, and clean restart.
5. Record the target and environment, steps, observed result, logs/errors, and
   any untested native-only behavior. Do not state that native behavior passed
   based only on a browser run.
