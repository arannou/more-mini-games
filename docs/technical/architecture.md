# Architecture Notes

## Current repository state

The web app is built with Vite and strict TypeScript, tested with Vitest
and checked with ESLint.
There is no Capacitor project yet, so the native platform adapters below are
still an intention. The only saved data is the settings and the high scores.

| Path                       | Responsibility                                            |
| -------------------------- | --------------------------------------------------------- |
| `src/shell/`               | Collection, settings, detail and loading screens, in HTML |
| `src/audio/`               | Playing synthesised sounds with the Web Audio API         |
| `src/games/types.ts`       | Contract between the shell and a game                     |
| `src/games/registry.ts`    | Games listed in the collection                            |
| `src/games/bow-and-arrow/` | One game: definition, rules, Phaser scene, HTML interface |
| `src/games/right-garage/`  | Another game, with the same parts                         |

- The registry holds descriptions only. A game's code and Phaser are fetched
  with a dynamic import when the player chooses Play.
- `launch()` receives a container, an `onQuit` callback, the sound settings and the
  high scores, and returns a handle with `destroy()` and `requestQuit()`. The game asks to quit; the shell
  destroys it and shows the collection.
- Each shell screen has its own browser history entry, described by
  `src/shell/route.ts`, and the URL never changes. When Back is used during a
  game, the shell returns to the game's entry and calls `requestQuit()`; once
  the player confirms, it shows the detail page. After a reload, a game's entry
  leads to its detail page.
- Two TypeScript versions are installed, because `typescript-eslint` does not
  support version 7 yet. `tsc` is version 7 (`@typescript/native`); ESLint uses
  version 6 through the `typescript` alias. Once `typescript-eslint` supports
  version 7, go back to a single `typescript` package.
- In Bow and arrow, `rules.ts` has no Phaser or browser dependency. The scene
  draws the level state. The status bar, menu and touch buttons are HTML, and
  `controls.ts` turns mouse and touch events into actions on the level.
  `keyboard.ts` does the same for keys, and is tested without a browser.
- The play area is always 960 units wide. Its height follows the shape of the
  screen, between 340 and 1200 units.
- In Right Garage, `network.ts` generates the roads as a tree on a grid of 8 × 4 square
  tiles, and tells where a car is on a tile. `rules.ts` runs a round on it. A car's
  direction is chosen when it enters a junction's tile, so a later tap cannot change it.
  Cars share one speed and leave at regular times, so they never meet.
- The world of Right Garage has a fixed size. `viewport.ts` centres it on the screen, and
  finds the point of the world under a tap. The scene fills the space around it with trees.
- `src/shell/sound-settings.ts` keeps the sound settings in `localStorage` and
  validates what it reads. If storage is blocked, they last until the page closes.
  Games never read storage themselves.
- `src/shell/display-settings.ts` does the same for the light or dark theme, and
  applies it as `data-theme` on `<html>`. By default the styles follow the device.
  The colours are properties in `shell.css`, written with `light-dark()`: use them
  for anything new in the shell. The build adds a fallback for older browsers. The theme does not affect games.
- `src/shell/high-scores.ts` keeps the five highest scores of each game in
  `localStorage`. A game receives `scores` from the shell and reports its score at the
  end of each level; one played game counts once, with its highest score.
- Everything saved on the device must have a `clear()` that `shell.ts` calls when the
  player deletes their data.
- `src/audio/sound-output.ts` owns an `AudioContext`: one per running game, created
  only when sound is on and closed when the game is destroyed. It resumes on user
  gestures, is suspended while the page is hidden, and limits the level so that
  sounds played together do not distort. If audio fails, the game stays silent.
- Phaser's audio is off. Bow and arrow's sounds are synthesised by
  `sound-effects.ts`, so there are no audio files. On each frame, `level-sounds.ts`
  compares the level with its previous state to find which sounds to play, and
  `rules.ts` knows nothing about sound.
- On touch devices the game is always shown sideways. When the screen is
  upright, CSS turns the game and its dialogs a quarter turn, because browsers
  such as Safari on iPhone cannot lock the orientation. `launch.ts` measures
  finger movement along the turned axis.

## Runtime layers

```text
Accessible web shell
        |
Game/application coordination
        |
Phaser scenes and presentation
        |
Typed game rules and state
        |
Platform adapters (web storage / Capacitor plugins)
```

### Game rules

Represent rules, progression, scoring, and validation as typed functions or
small domain services where possible. Keep these independent from Phaser
objects and native plugins so they can be tested without starting a renderer.
Persist only the state the product needs, and validate loaded values before
using them.

### Phaser presentation

Use scenes to own game flow and presentation. Keep scene responsibilities
cohesive and pass dependencies through explicit constructors, scene data, or
project conventions instead of hidden global state. A scene should dispose of
its input listeners, timers, tweens, and event subscriptions at the lifecycle
boundary where they are no longer needed.

Use the Phaser version and APIs present in the dependency manifest. Physics,
scale mode, renderer options, and asset loading strategy are configuration
decisions; do not assume defaults are suitable for every game.

### Web shell

Use the web shell for navigation, settings, dialogs, and controls that benefit
from semantic HTML, keyboard support, or assistive technology. Keep canvas
interaction available to touch and keyboard where the game design permits.
Coordinate shell and Phaser state through a small typed interface rather than
reaching into scene internals.

### Native platform adapters

Keep Capacitor plugin calls at the application boundary. Game rules should not
depend directly on `@capacitor/*` packages. Handle unsupported web runtimes and
plugin errors explicitly. Add permission declarations only for a feature that
requires them and explain the purpose to users.

## Lifecycle and resilience

- Treat app backgrounding, resume, orientation changes, and Android back
  navigation as explicit lifecycle events.
- Pause or resume gameplay according to the active game state; avoid duplicate
  listeners when a scene or app resumes.
- Design layout for small screens, safe areas, touch targets, and changing
  viewport dimensions.
- Make save operations resilient to interrupted app sessions; do not promise
  cloud or cross-device synchronization unless it is implemented.

## Verification

Test pure game rules and state transitions with the project's configured test
runner. Test Phaser integration at the narrowest boundary supported by the
repository. Validate browser behavior separately from native plugin behavior;
use an emulator, simulator, or device for native-only paths when configured.
