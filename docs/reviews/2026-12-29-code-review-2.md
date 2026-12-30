# Code review — checks, retry, keyboard, sound and level 3

- **Date:** 2026-12-29
- **Scope:** branches `claude/ci-checks` (MG-015), `claude/retry-and-keyboard`
  (MG-013, MG-014), `claude/sound` (MG-008, MG-020) and `claude/level-3` (MG-019)
- **Verdict:** ready for human review; no confirmed bugs. This was a review by the
  session that delivered the changes, not an independent one.

## Evidence reviewed

The source diff of each branch except the test files, screenshots of level 3, and
the result of the workflow run on the pull request.

## Findings

No blocking finding. Limitations to know about:

- Medium: nobody has listened to the sounds yet. They were only measured.
- Low: sound can only be muted from the collection's settings, not during a game
  (`src/shell/screens.ts`).
- Low: on a keyboard that does not type Latin letters, R does not load
  (`src/games/bow-and-arrow/keyboard.ts`).

## Checks

- On the last three branches combined: `npm run lint` and `npm run build` (includes
  the type check) passed, and `npm test` passed with 121 tests.
- The workflow passed on GitHub for `claude/ci-checks`, and cancelled an outdated
  run.
- Playwright script on the same combination, headless Chromium with a mouse and a
  keyboard: all three levels were won with real input, by a script that read the
  game state to aim. It also covered losing and retrying level 3, sounds, and the
  mute setting. The script is not in the repository.

## Remaining risks

- Not tested on a real device, or in Safari or Firefox.
- The speed of the bubbles needs a playtest by a person.
