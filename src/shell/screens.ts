import { button, el } from '../dom';
import type { GameDefinition, SoundSettings } from '../games/types';
import type { DisplaySettings, Theme } from './display-settings';
import { MAX_HIGH_SCORES, type HighScore } from './high-scores';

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
  scores: readonly HighScore[],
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
      ...(game.hasHighScores === false ? [] : [highScores(scores)]),
      controls,
    ),
    focusTarget: error ? play : heading,
  };
}

function highScores(scores: readonly HighScore[]): HTMLElement {
  const section = el('section', 'high-scores', el('h2', '', 'High scores'));
  if (scores.length === 0) {
    section.append(el('p', '', `Your ${MAX_HIGH_SCORES} best scores will appear here.`));
    return section;
  }
  const rows = scores.map(({ score, time }) => {
    const date = el('time', '', new Date(time).toLocaleDateString('en', { dateStyle: 'medium' }));
    date.dateTime = new Date(time).toISOString();
    return el('tr', '', el('td', '', String(score)), el('td', '', date));
  });
  const headings = ['Score', 'Date'].map((label) => {
    const heading = el('th', '', label);
    heading.scope = 'col';
    return heading;
  });
  section.append(el('table', '', el('thead', '', el('tr', '', ...headings)), el('tbody', '', ...rows)));
  return section;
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
    /** The player has confirmed. */
    onDeleteData: () => void;
  },
  /** What came of deleting the data, if the player has just done so. */
  deletion?: 'done' | 'failed',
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

  const confirmation = deleteConfirmation(actions.onDeleteData);
  const deleteButton = button('secondary-button', 'Delete my data', () => confirmation.showModal());
  const data = el(
    'section',
    'settings-group',
    el('h2', '', 'Data'),
    el('p', '', 'Your settings and high scores are kept on this device only.'),
    deleteButton,
    confirmation,
  );
  if (deletion) {
    const message = deletion === 'done' ? 'Your data was deleted.' : 'Your data could not be deleted from this device.';
    const result = el('p', deletion === 'done' ? 'success' : 'error', message);
    result.id = 'deletion-result';
    // Read out with the button, which has the focus: a message already on a new page may not be.
    deleteButton.setAttribute('aria-describedby', result.id);
    data.append(result);
  }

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
        el('fieldset', '', el('legend', '', 'Theme'), themeOption('device', 'Same as device'), themeOption('light', 'Light'), themeOption('dark', 'Dark')),
      ),
      data,
    ),
    focusTarget: deletion ? deleteButton : heading,
  };
}

function deleteConfirmation(onConfirm: () => void): HTMLDialogElement {
  const title = el('h2', '', 'Delete your data?');
  title.id = 'delete-title';
  const dialog = el('dialog', 'confirmation');
  dialog.setAttribute('aria-labelledby', title.id);
  dialog.append(
    title,
    el('p', '', 'This deletes the high scores of every game and resets your settings. It cannot be undone.'),
    // First, so that it gets the focus.
    button('primary-button', 'Keep my data', () => dialog.close()),
    button('secondary-button', 'Delete', () => {
      dialog.close();
      onConfirm();
    }),
  );
  return dialog;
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
