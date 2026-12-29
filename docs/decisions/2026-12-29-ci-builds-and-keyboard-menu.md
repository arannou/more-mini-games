# Decisions — builds and keyboard menu (2026-12-29)

Related stories: MG-013 and MG-016. Write after "Answer:".

1. MG-013: Space opens the menu today, but will now shoot. Which key should open
   the menu? Suggestion: Escape, which already closes it.

   Answer: M opens the menu, and Escape too.

2. MG-016: what does "desktop" mean? Either the web app in a desktop browser,
   which the web build already covers, or an app to install on Windows, macOS and
   Linux, which needs an extra packaging tool such as Electron or Tauri.
   Suggestion: start with the browser.

   Answer: The web app in a desktop browser.

3. MG-016: should mobile builds be signed from the start? Signing is needed to
   publish, and for iOS it needs a paid Apple developer account. Suggestion: start
   with unsigned test builds, and add signing once MG-017 is decided.

   Answer: Yes, signed from the start.
