# more-mini-games

A Phaser 4 + TypeScript game collection intended to run in the browser and be
packaged for iOS and Android with Capacitor.

## Current state

The web app runs in the browser, with one playable game: levels 1 to 3 of
Bow and arrow, played with a mouse, a keyboard or a touch screen. It has sound
effects, and the settings let the player mute them, change the volume, or choose a
light or dark theme for the collection. These settings and the five highest scores
are kept on the device, and the player can delete them. No Capacitor platform is
configured yet, so there is no iOS or Android build.

## Project guidance

- [Project instructions](./CLAUDE.md) define the stack, implementation
  boundaries, and safety rules.
- [Technical documentation](./docs/technical/README.md) contains architecture
  notes and studies.
- [Feature specifications](./docs/specifications/README.md) explain the
  one-user-story-per-file workflow and include a template and example.
- [Reviews](./docs/reviews/README.md) define dated code and sprint review
  summaries.
- [Decisions](./docs/decisions/) list open questions waiting for an answer.
- [Bug records](./docs/bugs/README.md) define how to record confirmed bugs.
- [Phaser development skill](./.claude/skills/phaser-game-development/SKILL.md)
  covers gameplay and scene work.
- [Capacitor integration skill](./.claude/skills/capacitor-native-integration/SKILL.md)
  covers native platform work.

## Getting started

You need npm and a Node.js version accepted by `engines` in `package.json`
(22.13 or later in the 22 line, 24, or 26 and later).

```sh
npm ci
npm run dev
```

| Script              | What it does                                    |
| ------------------- | ----------------------------------------------- |
| `npm run dev`       | Starts the development server                   |
| `npm test`          | Runs the unit tests once                        |
| `npm run typecheck` | Checks the types                                |
| `npm run lint`      | Runs ESLint                                     |
| `npm run build`     | Checks the types, then builds the app in `dist` |

GitHub runs the lint, type check and unit tests on every pull request and every
push to `main` ([workflow](./.github/workflows/checks.yml)).
When they pass, it builds the web app. The result can be downloaded for 30 days from
the run's page, as `web`. To try it, unzip it into `dist` and run `npx vite preview`:
opening `index.html` directly does not work.

The same workflow publishes the web app on Firebase Hosting: a test address for each pull
request, and the public site after each merge into `main`. This stays off until the
Firebase project is set up. See
[Publishing the web version](./docs/technical/web-publishing.md).

To add a game, describe it with a `GameDefinition` and list it in
`src/games/registry.ts`. See the
[architecture notes](./docs/technical/architecture.md).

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
