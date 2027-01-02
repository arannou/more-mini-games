import type { SoundSettings } from '../games/types';

export const DEFAULT_SOUND_SETTINGS: SoundSettings = { muted: false, volume: 70 };

const STORAGE_KEY = 'more-mini-games.sound';

export interface SoundSettingsStore {
  get(): SoundSettings;
  /** Applies until the page closes, and later too if the device can store it. */
  set(settings: SoundSettings): void;
  /** Goes back to the default. Returns false if the device could not delete the stored settings. */
  clear(): boolean;
}

/** @param getStorage May throw, as reading `window.localStorage` does when the browser blocks it. */
export function createSoundSettingsStore(
  getStorage: () => Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> = () => window.localStorage,
): SoundSettingsStore {
  let settings = DEFAULT_SOUND_SETTINGS;
  try {
    settings = parseSoundSettings(getStorage().getItem(STORAGE_KEY));
  } catch (error) {
    console.warn('Could not read the sound settings', error);
  }
  return {
    get: () => settings,
    set: (newSettings) => {
      settings = newSettings;
      try {
        getStorage().setItem(STORAGE_KEY, JSON.stringify(newSettings));
      } catch (error) {
        console.warn('Could not save the sound settings', error);
      }
    },
    clear: () => {
      settings = DEFAULT_SOUND_SETTINGS;
      try {
        getStorage().removeItem(STORAGE_KEY);
        return true;
      } catch (error) {
        console.warn('Could not delete the sound settings', error);
        return false;
      }
    },
  };
}

/** Reads stored settings, replacing whatever is missing or invalid with the default. */
export function parseSoundSettings(stored: string | null): SoundSettings {
  let value: unknown;
  try {
    value = JSON.parse(stored ?? 'null');
  } catch {
    return DEFAULT_SOUND_SETTINGS;
  }
  if (typeof value !== 'object' || value === null) return DEFAULT_SOUND_SETTINGS;
  const muted = 'muted' in value ? value.muted : undefined;
  const volume = 'volume' in value ? value.volume : undefined;
  return {
    muted: typeof muted === 'boolean' ? muted : DEFAULT_SOUND_SETTINGS.muted,
    volume:
      typeof volume === 'number' && volume >= 0 && volume <= 100 ? volume : DEFAULT_SOUND_SETTINGS.volume,
  };
}
