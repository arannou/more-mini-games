/** `device` follows the light or dark setting of the device. */
export const THEMES = ['device', 'light', 'dark'] as const;
export type Theme = (typeof THEMES)[number];

/** What the player chose for the look of the collection. Games keep their own look. */
export interface DisplaySettings {
  readonly theme: Theme;
}

export const DEFAULT_DISPLAY_SETTINGS: DisplaySettings = { theme: 'device' };

const STORAGE_KEY = 'more-mini-games.display';

export interface DisplaySettingsStore {
  get(): DisplaySettings;
  /** Applies until the page closes, and later too if the device can store it. */
  set(settings: DisplaySettings): void;
  /** Goes back to the default. Returns false if the device could not delete the stored settings. */
  clear(): boolean;
}

/** @param getStorage May throw, as reading `window.localStorage` does when the browser blocks it. */
export function createDisplaySettingsStore(
  getStorage: () => Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> = () => window.localStorage,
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
    clear: () => {
      settings = DEFAULT_DISPLAY_SETTINGS;
      try {
        getStorage().removeItem(STORAGE_KEY);
        return true;
      } catch (error) {
        console.warn('Could not delete the display settings', error);
        return false;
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
  return { theme: THEMES.find((known) => known === theme) ?? DEFAULT_DISPLAY_SETTINGS.theme };
}

/** Shows the page in these settings. The colours themselves are in shell.css. */
export function applyDisplaySettings({ theme }: DisplaySettings): void {
  document.documentElement.dataset.theme = theme;
  // The browser's own bars take the colour of the page.
  const color = getComputedStyle(document.body).backgroundColor;
  for (const meta of document.querySelectorAll('meta[name="theme-color"]')) meta.setAttribute('content', color);
}
