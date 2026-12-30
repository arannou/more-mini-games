import { button, el } from '../dom';
import type { GameDefinition, SoundSettings } from '../games/types';
import type { DisplaySettings, Theme } from './display-settings';

export interface Screen {
  readonly element: HTMLElement;
  /** Receives the focus when the screen is shown. */
  readonly focusTarget: HTMLElement;
}

export function collectionScreen(
  games: readonly GameDefinition[],
  actions: { onSelect: (game: GameDefinition) => void; onSettings: () => void },
  /** What the player comes back from. */
  origin?: GameDefinition | 'settings',
): Screen {
  const heading = pageHeading('More mini games');
  const settings = button('secondary-button', 'Settings', actions.onSettings);
  let focusTarget: HTMLElement = origin === 'settings' ? settings : heading;

  const list = el('ul', 'game-grid');
  // Safari drops list semantics when the bullets are removed.
  list.setAttribute('role', 'list');
  for (const game of games) {
    const icon = el('img', 'game-icon');
    icon.src = game.iconUrl;
    icon.alt = '';
    icon.width = 112;
    icon.height = 112;
    const tile = button('game-tile', '', () => actions.onSelect(game));
    tile.append(icon, el('span', '', game.title));
    if (game === origin) focusTarget = tile;
    list.append(el('li', '', tile));
  }

  return {
    element: el(
      'main',
      'page',
      el('div', 'page-header', heading, settings),
      el('p', 'lead', 'Pick a game to see how it plays.'),
      list,
    ),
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

export function settingsScreen(
  sound: SoundSettings,
  display: DisplaySettings,
  actions: {
    onBack: () => void;
    onSoundChange: (sound: SoundSettings) => void;
    /** The player has finished a change and may want to hear it. */
    onSoundChosen: () => void;
    onDisplayChange: (display: DisplaySettings) => void;
  },
): Screen {
  const heading = pageHeading('Settings');

  const mute = el('input');
  mute.type = 'checkbox';
  mute.checked = sound.muted;

  const volume = el('input');
  volume.type = 'range';
  volume.id = 'volume';
  volume.min = '0';
  volume.max = '100';
  volume.value = String(sound.volume);
  const volumeLabel = el('label', '', 'Volume');
  volumeLabel.htmlFor = volume.id;
  // Screen readers already announce the slider's own value.
  const volumeValue = el('span', 'setting-value', volume.value);
  volumeValue.setAttribute('aria-hidden', 'true');

  const save = (): void => {
    volumeValue.textContent = volume.value;
    actions.onSoundChange({ muted: mute.checked, volume: volume.valueAsNumber });
  };
  mute.addEventListener('change', () => {
    save();
    actions.onSoundChosen();
  });
  volume.addEventListener('input', save);
  volume.addEventListener('change', actions.onSoundChosen);

  const themeOption = (theme: Theme, label: string): HTMLElement => {
    const radio = el('input');
    radio.type = 'radio';
    radio.name = 'theme';
    radio.value = theme;
    radio.checked = display.theme === theme;
    // Only the option being selected reports a change, not the one it replaces.
    radio.addEventListener('change', () => actions.onDisplayChange({ theme }));
    return el('label', 'setting', radio, label);
  };

  return {
    element: el(
      'main',
      'page',
      button('back-button', 'All games', actions.onBack),
      heading,
      el(
        'section',
        'settings-group',
        el('h2', '', 'Sound'),
        el('label', 'setting', mute, 'Mute'),
        el('div', 'setting', volumeLabel, volume, volumeValue),
      ),
      el(
        'section',
        'settings-group',
        el('h2', '', 'Display'),
        el('fieldset', '', el('legend', '', 'Theme'), themeOption('light', 'Light'), themeOption('dark', 'Dark')),
      ),
    ),
    focusTarget: heading,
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
