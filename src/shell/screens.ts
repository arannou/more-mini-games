import { button, el } from '../dom';
import type { GameDefinition } from '../games/types';

export interface Screen {
  readonly element: HTMLElement;
  /** Receives the focus when the screen is shown. */
  readonly focusTarget: HTMLElement;
}

export function collectionScreen(
  games: readonly GameDefinition[],
  onSelect: (game: GameDefinition) => void,
  selectedGame?: GameDefinition,
): Screen {
  const heading = pageHeading('More mini games');
  let focusTarget: HTMLElement = heading;

  const list = el('ul', 'game-grid');
  // Safari drops list semantics when the bullets are removed.
  list.setAttribute('role', 'list');
  for (const game of games) {
    const icon = el('img', 'game-icon');
    icon.src = game.iconUrl;
    icon.alt = '';
    icon.width = 112;
    icon.height = 112;
    const tile = button('game-tile', '', () => onSelect(game));
    tile.append(icon, el('span', '', game.title));
    if (game === selectedGame) focusTarget = tile;
    list.append(el('li', '', tile));
  }

  return {
    element: el('main', 'page', heading, el('p', 'lead', 'Pick a game to see how it plays.'), list),
    focusTarget,
  };
}

export function detailScreen(
  game: GameDefinition,
  actions: { onBack: () => void; onPlay: () => void },
  error?: string,
): Screen {
  const heading = pageHeading(game.title);
  const play = button('primary-button', 'Play', actions.onPlay);

  const picture = el('img', 'game-picture');
  picture.src = game.picture.url;
  picture.alt = game.picture.alt;
  picture.width = game.picture.width;
  picture.height = game.picture.height;

  const controls = el('section', 'controls', el('h2', '', 'Controls'));
  const schemes = el('div', 'control-schemes');
  for (const scheme of game.controls) {
    const steps = el('ul', '', ...scheme.steps.map((step) => el('li', '', step)));
    schemes.append(el('section', 'control-scheme', el('h3', '', scheme.title), steps));
  }
  controls.append(schemes);

  const intro = el('div', 'intro', ...game.synopsis.map((paragraph) => el('p', '', paragraph)));
  if (error) {
    const alert = el('p', 'error', error);
    alert.setAttribute('role', 'alert');
    intro.append(alert);
  }
  intro.append(play);

  return {
    element: el(
      'main',
      'page',
      button('back-button', 'All games', actions.onBack),
      heading,
      el('div', 'game-summary', picture, intro),
      controls,
    ),
    focusTarget: error ? play : heading,
  };
}

export function loadingScreen(game: GameDefinition, onCancel: () => void): Screen {
  const status = el('p', 'lead', `Loading ${game.title}…`);
  status.setAttribute('role', 'status');
  const cancel = button('secondary-button', 'Cancel', onCancel);
  return { element: el('main', 'page loading', status, cancel), focusTarget: cancel };
}

function pageHeading(text: string): HTMLHeadingElement {
  const heading = el('h1', '', text);
  heading.tabIndex = -1;
  return heading;
}
