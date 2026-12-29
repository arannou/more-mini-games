# Code review — level 2, Back button and ESLint

- **Date:** 2026-12-29
- **Scope:** branch `claude/daily-2026-12-29` against `main` (MG-004, and
  answers 1 and 5 of the
  [2026-12-28 decisions](../decisions/2026-12-28-first-playable-slice.md))
- **Verdict:** ready for human review; no confirmed bugs left. This was a
  self-review by the session that wrote the change, not an independent one.

## Evidence reviewed

The source diff except the test file, story MG-004, and screenshots of level 2
on a computer and on emulated phones.

## Findings

- Fixed before delivery: Back on the result screen reloaded the page
  (`src/shell/shell.ts`).
- Low: Back or Quit on the level 1 result screen leaves without confirmation,
  although level 2 was still to come. This follows answer 4.
- Low: an arrow still flying after the last red balloon is popped can hit a
  yellow one and cost points.

## Checks

- `npm ci`: 0 vulnerabilities reported.
- `npm run lint`: passed.
- `npm test`: 54 passed.
- `npm run build` (includes the type check): passed.
- Playwright script against the development server, headless Chromium: passed.
  With a mouse, both levels were won with real mouse input, by a script that
  read the game state to aim. It also covered Back, Forward, reload and a
  failed launch. On three emulated phone screens it covered loading, shooting
  and Back in level 2. The script is not in the repository.

## Remaining risks

- Not tested on a real phone, or in Safari or Firefox.
- The level 2 layout and the yellow balloons' speeds need a playtest by a person.
- Two TypeScript versions are installed until `typescript-eslint` supports
  version 7.
