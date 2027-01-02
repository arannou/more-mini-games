# Code review — owner's notes, high scores and data

- **Date:** 2026-12-30
- **Scope:** branch `claude/daily-2026-12-30` after `cc1cf11`: changes to Bow and
  arrow, device theme, MG-005 and MG-010
- **Verdict:** ready for human review; no confirmed bugs. This was a review by the
  session that delivered the change, not an independent one.

## Evidence reviewed

The full source diff, and screenshots of the game, the game's page and the settings.

## Findings

No blocking finding. Two were found and fixed during the review: with the new "Best"
counter, the top bar was too wide for a 320-pixel desktop window, and "Best" kept a
score that a penalty had then lowered.

- Low: a score is recorded at the end of a level. Points from a level that is quit
  halfway are lost, and the quit confirmation says so.
- Low: the browser's own bar keeps the theme's colour during a game.

## Checks

- `npm run lint`, `npm run build` (includes the type check) and `npm test` passed.
- Playwright scripts on the production build, headless Chromium: winning level 1, losing
  it and finding the score on the game's page, cancelling then confirming the deletion of
  data, following the device's theme and overriding it, and the width of the game's
  top bar on five screen shapes. The scripts are not in the repository.

## Remaining risks

- Not tested on a real device, with a screen reader, or in Safari or Firefox.
- The screens themselves have no automated test in the repository.
