import { el } from '../dom';
import type { GameDefinition, GameHandle, SoundSettings } from '../games/types';
import { applyDisplaySettings, createDisplaySettingsStore, type DisplaySettings } from './display-settings';
import { createHighScoreStore } from './high-scores';
import { ROUTE_DEPTH, resolveRoute, type Route } from './route';
import { collectionScreen, detailScreen, loadingScreen, settingsScreen, type Screen } from './screens';
import { createSoundSettingsStore } from './sound-settings';
import { playVolumeSample } from './volume-sample';

const APP_TITLE = 'More mini games';

/**
 * Navigation between the collection, the settings, a game's detail page and the running game.
 * Each has its own browser history entry, so Back goes back one screen.
 */
export function startShell(root: HTMLElement, games: readonly GameDefinition[]): void {
  const soundSettings = createSoundSettingsStore();
  const displaySettings = createDisplaySettingsStore();
  const highScores = createHighScoreStore();
  applyDisplaySettings(displaySettings.get());
  /** Identifies the latest launch, so that a cancelled one cannot start a game later. */
  let currentLaunch = 0;
  let running: GameHandle | undefined;
  /** Going back takes a moment. A second click meanwhile must not go back further, out of the site. */
  let leaving = false;
  /** Back was used during the game, which has not been asked to quit yet. */
  let backPressed = false;
  /** The screen last opened from the collection, whose button gets the focus back there. */
  let lastOpened: GameDefinition | 'settings' | undefined;
  /** Shown once, on the detail page a failed launch returns to. */
  let launchError: string | undefined;

  function show(screen: Screen, title: string, focus = true): void {
    root.replaceChildren(screen.element);
    document.title = title;
    window.scrollTo(0, 0);
    if (focus) screen.focusTarget.focus();
  }

  function showCollection(focus = true): void {
    const actions = {
      onSelect: (game: GameDefinition) => open({ screen: 'detail', gameId: game.id }),
      onSettings: () => open({ screen: 'settings' }),
    };
    show(collectionScreen(games, actions, lastOpened), APP_TITLE, focus);
  }

  function showSettings(deletion?: 'done' | 'failed'): void {
    const actions = {
      onBack: () => leaveTo('collection'),
      onSoundChange: (sound: SoundSettings) => soundSettings.set(sound),
      onSoundChosen: () => playVolumeSample(soundSettings.get()),
      onDisplayChange: (display: DisplaySettings) => {
        displaySettings.set(display);
        applyDisplaySettings(display);
      },
      onDeleteData: () => {
        const deleted = [soundSettings, displaySettings, highScores].map((store) => store.clear());
        applyDisplaySettings(displaySettings.get());
        showSettings(deleted.every(Boolean) ? 'done' : 'failed');
      },
    };
    show(settingsScreen(soundSettings.get(), displaySettings.get(), actions, deletion), `Settings – ${APP_TITLE}`);
  }

  function showDetail(game: GameDefinition): void {
    const actions = {
      onBack: () => leaveTo('collection'),
      onPlay: () => open({ screen: 'game', gameId: game.id }),
    };
    show(detailScreen(game, highScores.get(game.id), actions, launchError), `${game.title} – ${APP_TITLE}`);
    launchError = undefined;
  }

  /** Goes one screen further. */
  function open(route: Route): void {
    if (leaving) return;
    history.pushState(route, '');
    showCurrentEntry();
  }

  /** Goes back to an earlier screen, which `popstate` then shows. */
  function leaveTo(screen: 'collection' | 'detail'): void {
    if (leaving) return;
    leaving = true;
    running?.destroy();
    running = undefined;
    backPressed = false;
    history.go(ROUTE_DEPTH[screen] - currentDepth());
  }

  function currentDepth(): number {
    return ROUTE_DEPTH[resolveRoute(history.state, games).screen];
  }

  function showCurrentEntry(): void {
    // Whatever was loading is no longer wanted.
    currentLaunch += 1;
    const { screen, game } = resolveRoute(history.state, games);
    if (screen === 'settings') {
      lastOpened = 'settings';
      showSettings();
      return;
    }
    if (!game) {
      showCollection();
      return;
    }
    lastOpened = game;
    if (screen === 'game') void play(game);
    else showDetail(game);
  }

  async function play(game: GameDefinition): Promise<void> {
    const thisLaunch = currentLaunch;
    show(loadingScreen(game, () => leaveTo('collection')), `${game.title} – ${APP_TITLE}`);

    try {
      const launch = await game.load();
      if (thisLaunch !== currentLaunch) return;

      const container = el('div', 'game-container');
      root.replaceChildren(container);
      running = launch({
        container,
        onQuit: () => leaveTo('collection'),
        sound: soundSettings.get(),
        scores: highScores.forGame(game.id),
      });
    } catch (error) {
      if (thisLaunch !== currentLaunch) return;
      console.error(`Could not start ${game.id}`, error);
      launchError = `${game.title} could not start. Check your connection and try again. If it still fails, reload the page.`;
      leaveTo('detail');
    }
  }

  window.addEventListener('popstate', () => {
    leaving = false;
    if (!running) {
      showCurrentEntry();
      return;
    }
    // Back was used during a game: return to the game's entry, then ask to quit from there.
    const missing = ROUTE_DEPTH.game - currentDepth();
    if (missing > 0) {
      backPressed = true;
      history.go(missing);
    } else if (backPressed) {
      backPressed = false;
      running.requestQuit(() => leaveTo('detail'));
    }
  });

  // The styles follow the device by themselves, but the colour of the browser's bars does not.
  window
    .matchMedia('(prefers-color-scheme: dark)')
    .addEventListener('change', () => applyDisplaySettings(displaySettings.get()));

  // After a reload, a game does not start again by itself: return to its detail page.
  const initial = resolveRoute(history.state, games);
  if (initial.screen === 'game') {
    leaveTo('detail');
  } else if (initial.screen !== 'collection') {
    showCurrentEntry();
  } else {
    // Leave the focus at the top of the document on the first visit.
    showCollection(false);
  }
}
