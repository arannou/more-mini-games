# Code review — light and dark theme

- **Date:** 2026-12-30
- **Scope:** branch `claude/daily-2026-12-30` (MG-007)
- **Commit:** `cc1cf11`. Later commits are covered by the
  [second review](./2026-12-30-code-review-2.md).
- **Verdict:** ready for human review; no confirmed bugs. This was a review by the
  session that delivered the change, not an independent one.

## Evidence reviewed

The full source diff, and screenshots of the settings in both themes, of the
collection and detail page in dark, and of the game menu in both.

## Findings

No blocking finding. Limitations to know about:

- Low: the theme is applied once the script has loaded, so a player who chose dark
  can briefly see a light page at startup on a slow connection
  (`src/shell/shell.ts`). An inline script in `index.html` would avoid it.
- Low: the browser's own bar keeps the chosen theme's colour during a game.

## Checks

- `npm run lint` and `npm run build` (includes the type check) passed, and
  `npm test` passed with 135 tests, 14 of them new.
- Playwright script on the production build, headless Chromium: choosing a theme
  with the keyboard, keeping it after a reload and in a new tab, no sideways
  scrolling at 320 pixels wide, and the same computed colours in Bow and arrow in
  both themes. The script is not in the repository.
- Computed contrast of text is at least 4.5:1, and of button borders and the focus
  ring at least 3:1, in both themes.

## Remaining risks

- Not tested on a real device, with a screen reader, or in Safari or Firefox.
- The settings screen itself has no automated test in the repository.
