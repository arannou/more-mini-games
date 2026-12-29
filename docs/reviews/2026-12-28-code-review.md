# Code review — first playable slice

- **Date:** 2026-12-28
- **Scope:** branch `claude/daily-2026-12-28` against `main` (MG-001, MG-002,
  MG-003 and the project scaffold)
- **Verdict:** ready for human review; no confirmed bugs

## Evidence reviewed

The TypeScript source except the test file, the documentation diff, the three
stories, and screenshots of the running app.

## Findings

No blocking finding. Limitations to know about:

- Low: mouse or touch is chosen once, at launch
  (`src/games/bow-and-arrow/launch.ts`). On a hybrid laptop detected as a mouse
  device, a finger cannot load arrows.
- Low: there are no browser-history entries, so Back leaves the site.
- Low: aiming and shooting have no keyboard equivalent.

The last two are questions in the
[decision file](../decisions/2026-12-28-first-playable-slice.md).

## Checks

- `npm ci`: 0 vulnerabilities reported.
- `npm test`: 32 passed.
- `npm run build` (includes the type check): passed.
- Playwright scripts against the production build, headless Chromium, with a
  mouse at 1280x720 and emulated touch at four phone sizes: all passed. These
  scripts are not in the repository.
- Lint: not run, none is configured.

## Remaining risks

- Not tested on a real phone, or in Safari or Firefox.
- Winning was played through with the mouse only. Touch runs covered loading,
  moving, shooting, popping and losing.
- The game and Phaser download as one 1.56 MB file (417 kB compressed) on Play.
