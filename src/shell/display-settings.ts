export type Theme = 'light' | 'dark';

/** What the player chose for the look of the collection. Games keep their own look. */
export interface DisplaySettings {
  readonly theme: Theme;
}

export const DEFAULT_DISPLAY_SETTINGS: DisplaySettings = { theme: 'light' };

const STORAGE_KEY = 'more-mini-games.display';

export interface DisplaySettingsStore {
  get(): DisplaySettings;
  /** Applies until the page closes, and later too if the device can store it. */
  set(settings: DisplaySettings): void;
}

/** @param getStorage May throw, as reading `window.localStorage` does when the browser blocks it. */
export function createDisplaySettingsStore(
  getStorage: () => Pick<Storage, 'getItem' | 'setItem'> = () => window.localStorage,
): DisplaySettingsStore {
  let settings = DEFAULT_DISPLAY_SETTINGS;
  try {
    settings = parseDisplaySettings(getStorage().getItem(STORAGE_KEY));
  } catch (error) {
    console.warn('Could not read the display settings', error);
  }
  return {
    get: () => settings,
    set: (newSettings) => {
      settings = newSettings;
      try {
        getStorage().setItem(STORAGE_KEY, JSON.stringify(newSettings));
      } catch (error) {
        console.warn('Could not save the display settings', error);
      }
    },
  };
}

/** Reads stored settings, replacing whatever is missing or invalid with the default. */
export function parseDisplaySettings(stored: string | null): DisplaySettings {
  let value: unknown;
  try {
    value = JSON.parse(stored ?? 'null');
  } catch {
    return DEFAULT_DISPLAY_SETTINGS;
  }
  if (typeof value !== 'object' || value === null) return DEFAULT_DISPLAY_SETTINGS;
  const theme = 'theme' in value ? value.theme : undefined;
  return { theme: theme === 'light' || theme === 'dark' ? theme : DEFAULT_DISPLAY_SETTINGS.theme };
}

/** Shows the page in these settings. The colours themselves are in shell.css. */
export function applyDisplaySettings({ theme }: DisplaySettings): void {
  const page = document.documentElement;
  page.dataset.theme = theme;
  // The browser's own bars take the colour of the page.
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', getComputedStyle(page).getPropertyValue('--page').trim());
}
