# more-mini-games Project Instructions

## Project status

This repository is the starting point for a Phaser 4 + TypeScript game
collection packaged for mobile with Capacitor. At the time these instructions
were written, there is no application source, package manifest, or native
platform project checked in. Treat the existing repository as the source of
truth and do not claim that suggested files, scripts, or features already
exist.

## Stack and project boundaries

- Phaser 4 owns the game canvas, scenes, rendering, input, and configured
  physics.
- TypeScript is used for game and application code. Preserve strict typing and
  avoid `any`.
- Capacitor packages the web build for native iOS and Android when those
  platforms are configured.
- Keep core game rules independent of browser and native APIs. Isolate
  platform-specific behavior behind small services or adapters.
- Use the versions and scripts in the checked-in package manifest and lockfile;
  do not guess versions or change dependencies without need.
- Do not add Vue, React, a backend, a game framework, or a state library unless
  the task explicitly calls for it.

## Before changing code

1. Read the relevant specification and acceptance criteria.
2. Inspect the package scripts and nearby code before choosing commands or
   patterns.
3. Keep the change focused and preserve the existing project structure.
4. Ask before consequential product, architecture, native permission, data
   collection, or destructive decisions.
5. Add or update focused tests for behavior that changes.
6. Run the smallest relevant checks available and report results honestly.

## Feature specifications

- Store feature user stories in `docs/specifications/features/`, grouped by
  status.
- Keep exactly one user story (US) in each Markdown file. Use the template at
  `docs/specifications/templates/user-story-template.md`.
- Read `docs/specifications/README.md` for naming, status, and workflow rules.
- Use `docs/specifications/examples/` as format guidance only; example stories
  are not approved product requirements.

## Documentation rules

- Save every code review and sprint review summary in a dated Markdown file
  under `docs/reviews/`. Follow `docs/reviews/README.md`; do not put sprint
  reviews in a separate folder.
- Add each confirmed, newly discovered bug as its own record under
  `docs/bugs/`, following `docs/bugs/README.md`. Link the bug record from the
  related review when applicable. Do not create bug records for guesses or
  duplicate existing bugs.
- Write studies and technical documentation under `docs/technical/`.
  Research studies belong in `docs/technical/studies/`. Follow
  `docs/technical/README.md`.
- Whenever you have a question or need a decision, white it in a dated Markdown file under `docs/decisions`. Each decision file is a list of numeroted questions with an empty slot "Anwser: "
- Do not overwrite an existing report. Use the documented suffix when a same
  type of report already exists for that date.

## Phaser and game code

- Keep each scene focused on a game flow or screen. Share durable game state
  through explicitly typed models or services, not hidden globals.
- Separate game rules from Phaser display objects so rules can be tested
  without rendering where practical.
- Give scenes, timers, tweens, input handlers, and event subscriptions clear
  owners and clean them up when scenes stop or shut down.
- Use Phaser's APIs and types from the installed Phaser 4 version. Confirm
  exact API names in the installed types or current project usage before
  changing scene, input, renderer, or physics code.
- Prefer data-driven configuration for repeated game content. Keep asset paths
  and preload ownership consistent with the existing asset pipeline.
- Do not assume a physics engine is enabled; follow the game configuration.

## TypeScript and application code

- Keep types explicit at game, storage, and platform boundaries.
- Validate persisted, URL-derived, and plugin-returned data before using it as
  trusted game state.
- Avoid unnecessary abstractions and dependencies. Keep asynchronous failures
  visible to the caller or user.
- Avoid direct DOM manipulation of the Phaser canvas. Use the existing
  application shell for menus or dialogs that need semantic HTML and accessible
  controls.

## Capacitor and mobile behavior

- Check `capacitor.config.*`, installed plugin versions, and native platform
  folders before making platform assumptions.
- Keep plugin use behind a small boundary so browser builds and tests can run
  without native APIs where supported.
- Request only permissions required by the feature, at the time they are
  needed, with a clear user-facing reason. Never add permission declarations
  speculatively.
- Account for app pause/resume, Android back navigation, safe areas, keyboard
  behavior, touch input, and changing screen sizes when they affect the
  feature.
- Do not run native sync, open platform IDEs, install on a device, or publish a
  build unless the user asks or the task requires it.
- Never add credentials, signing keys, provisioning profiles, or local
  environment files to source control.

## Testing and commands

- Use the scripts actually declared in `package.json`; do not assume test,
  lint, type-check, or build scripts exist.
- Prefer focused tests for pure game rules and state transitions.
- Use browser/device tests only when the project has the required runner and
  target configured. A browser test does not prove native plugin behavior.
- Before a Capacitor native run, build the web app and synchronize the
  configured platform using the repository's documented scripts.
- Report platform coverage explicitly (for example, browser only, Android
  emulator, or iOS simulator).

## Git safety

- Use a task-specific feature branch; do not work directly on `main` or
  `master`.
- Do not commit, push, merge, rebase, deploy, publish, or perform destructive
  operations unless explicitly requested.
- Preserve user changes and inspect the final diff before reporting.

## Final report

Be concise and include status, summary, key files, checks run and their
results, plus any unresolved platform or product decisions.
