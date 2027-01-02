import { afterEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_SOUND_SETTINGS, createSoundSettingsStore, parseSoundSettings } from './sound-settings';

afterEach(() => vi.restoreAllMocks());

function memoryStorage(): Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> {
  const items = new Map<string, string>();
  return {
    getItem: (key) => items.get(key) ?? null,
    setItem: (key, value) => void items.set(key, value),
    removeItem: (key) => void items.delete(key),
  };
}

describe('parseSoundSettings', () => {
  it('reads valid settings', () => {
    expect(parseSoundSettings('{"muted":true,"volume":25}')).toEqual({ muted: true, volume: 25 });
  });

  it.each([null, '', 'rubbish', 'null', '3', '[]', '{}', '{"muted":"yes","volume":"loud"}'])(
    'uses the defaults for %j',
    (stored) => {
      expect(parseSoundSettings(stored)).toEqual(DEFAULT_SOUND_SETTINGS);
    },
  );

  it.each(['-1', '101', '1e999', 'null'])('replaces the volume %s but keeps the valid mute setting', (volume) => {
    expect(parseSoundSettings(`{"muted":true,"volume":${volume}}`)).toEqual({
      muted: true,
      volume: DEFAULT_SOUND_SETTINGS.volume,
    });
  });
});

describe('createSoundSettingsStore', () => {
  it('finds the settings again next time', () => {
    const storage = memoryStorage();
    createSoundSettingsStore(() => storage).set({ muted: true, volume: 10 });
    expect(createSoundSettingsStore(() => storage).get()).toEqual({ muted: true, volume: 10 });
  });

  it('goes back to the default once cleared', () => {
    const storage = memoryStorage();
    const store = createSoundSettingsStore(() => storage);
    store.set({ muted: true, volume: 10 });
    expect(store.clear()).toBe(true);
    expect(store.get()).toEqual(DEFAULT_SOUND_SETTINGS);
    expect(createSoundSettingsStore(() => storage).get()).toEqual(DEFAULT_SOUND_SETTINGS);
  });

  it('keeps settings in memory when storage is blocked', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const store = createSoundSettingsStore(() => {
      throw new Error('Blocked');
    });
    expect(store.get()).toEqual(DEFAULT_SOUND_SETTINGS);
    store.set({ muted: true, volume: 10 });
    expect(store.get()).toEqual({ muted: true, volume: 10 });
  });
});
