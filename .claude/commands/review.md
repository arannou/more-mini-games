---
description: Read-only review of Phaser 4, TypeScript, and Capacitor changes.
---
Review scope, base branch, or specification: $ARGUMENTS

1. Include staged, unstaged, and relevant committed changes in the requested
   scope. Do not assume a base branch exists; use available Git history.
2. Read the named specification when provided.
3. Review read-only. Focus on correctness, Phaser lifecycle, typed game state,
   platform boundaries, native lifecycle and permissions, accessibility, and
   targeted test coverage.
4. Verify findings against code and available checks. Separate browser
   validation from native device/emulator evidence.
5. Write a concise, dated review summary under `docs/reviews/`, following
   `docs/reviews/README.md`. Include scope, evidence, prioritized findings,
   verdict, checks, and residual risks.
6. For each confirmed new bug, create an individual record under `docs/bugs/`
   following `docs/bugs/README.md` and link to it from the review. Do not
   create speculative or duplicate bug records.
7. Do not modify application source code during review.