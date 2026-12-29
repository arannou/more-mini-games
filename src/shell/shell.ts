import { el } from '../dom';
import type { GameDefinition, GameHandle } from '../games/types';
import { collectionScreen, detailScreen, loadingScreen, type Screen } from './screens';

const APP_TITLE = 'More mini games';

/** Navigation between the collection, a game's detail page and the running game. */
export function startShell(root: HTMLElement, games: readonly GameDefinition[]): void {
  /** Identifies the latest launch, so that a cancelled one cannot start a game later. */
  let currentLaunch = 0;

  function show(screen: Screen, title: string, focus = true): void {
    root.replaceChildren(screen.element);
    document.title = title;
    window.scrollTo(0, 0);
    if (focus) screen.focusTarget.focus();
  }

  function showCollection(selectedGame?: GameDefinition, focus = true): void {
    show(collectionScreen(games, (game) => showDetail(game), selectedGame), APP_TITLE, focus);
  }

  function showDetail(game: GameDefinition, error?: string): void {
    const actions = { onBack: () => showCollection(game), onPlay: () => void play(game) };
    show(detailScreen(game, actions, error), `${game.title} – ${APP_TITLE}`);
  }

  async function play(game: GameDefinition): Promise<void> {
    currentLaunch += 1;
    const thisLaunch = currentLaunch;
    const cancel = (): void => {
      currentLaunch += 1;
      showCollection(game);
    };
    show(loadingScreen(game, cancel), `${game.title} – ${APP_TITLE}`);

    try {
      const launch = await game.load();
      if (thisLaunch !== currentLaunch) return;

      const container = el('div', 'game-container');
      root.replaceChildren(container);
      let handle: GameHandle | undefined;
      handle = launch({
        container,
        onQuit: () => {
          handle?.destroy();
          handle = undefined;
          showCollection(game);
        },
      });
    } catch (error) {
      if (thisLaunch !== currentLaunch) return;
      console.error(`Could not start ${game.id}`, error);
      showDetail(
        game,
        `${game.title} could not start. Check your connection and try again. If it still fails, reload the page.`,
      );
    }
  }

  // Leave the focus at the top of the document on the first visit.
  showCollection(undefined, false);
}
