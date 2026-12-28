# more-mini-games

A Phaser 4 + TypeScript game collection intended to run in the browser and be
packaged for iOS and Android with Capacitor.

## Current state

This repository currently contains project guidance but no application source,
`package.json`, lockfile, or configured Capacitor platform. The stack guidance
describes conventions for future work; it does not mean the app has been
scaffolded or built.

## Project guidance

- [Project instructions](./CLAUDE.md) define the stack, implementation
  boundaries, and safety rules.
- [Technical documentation](./docs/technical/README.md) contains architecture
  notes and studies.
- [Feature specifications](./docs/specifications/README.md) explain the
  one-user-story-per-file workflow and include a template and example.
- [Reviews](./docs/reviews/README.md) define dated code and sprint review
  summaries.
- [Bug records](./docs/bugs/README.md) define how to record confirmed bugs.
- [Phaser development skill](./.claude/skills/phaser-game-development/SKILL.md)
  covers gameplay and scene work.
- [Capacitor integration skill](./.claude/skills/capacitor-native-integration/SKILL.md)
  covers native platform work.

## Getting started

No runnable app scripts are present yet. Once the app scaffold is added:

1. Check the `package.json` engines and scripts and use the repository's
   package manager and lockfile.
2. Install dependencies with the package manager's reproducible install
   command when a lockfile is checked in.
3. Run only scripts that exist in the manifest. Typical tasks are web
   development, type-checking, tests, and a production build.
4. Configure Capacitor's `webDir` to the actual web build output, then add and
   synchronize only the native platforms the project supports.

Do not copy example commands from other projects as if they were configured
here.

## Documentation and agent commands

Claude Code guidance is in `CLAUDE.md` and `.claude/`. Available project
commands are:

- `/implement <specification>` — implement a scoped game or platform task.
- `/review [base branch] [specification]` — review changes and write a dated
  summary under `docs/reviews/`.
- `/sprint-review <period or label>` — summarize sprint evidence in a dated
  file under `docs/reviews/`.
- `/mobile-smoke-test <platform>` — follow a manual mobile validation checklist
  for an already-configured platform.

The commands do not install dependencies, create native projects, publish
builds, or change permissions without explicit task scope.
