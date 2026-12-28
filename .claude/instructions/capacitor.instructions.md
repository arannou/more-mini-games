---
description: Capacitor and native-mobile integration guidance for the game app.
applyTo: '**/*.{ts,tsx,js,json,xml,plist,swift,kt,java}'
---
# Capacitor Instructions

- Inspect `capacitor.config.*`, installed Capacitor/plugin versions, and
  existing native targets before changing platform behavior.
- Keep game rules and shared application logic independent of native plugins.
  Put native calls behind a small, typed adapter and handle unsupported
  platforms and plugin errors explicitly.
- Do not assume every plugin is available on web, Android, and iOS. Check its
  platform support and installed implementation before calling it.
- Request only the permissions the feature needs. Explain the need in the UI
  and add platform declarations only when required by the supported target.
- Consider app state changes, system back behavior, keyboard resize, safe-area
  insets, orientation, and touch target size when relevant to the feature.
- Use the configured web output directory and repository scripts. Build the
  web app before syncing native projects when the configured workflow requires
  it.
- Do not edit generated native artifacts blindly. Determine whether the
  project treats them as source-controlled or regenerated output.
- Do not commit signing materials, credentials, device identifiers, or local
  environment files.
- Verify native-only behavior on the relevant simulator, emulator, or device;
  do not present browser testing as proof of native functionality.
