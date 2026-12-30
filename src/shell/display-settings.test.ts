import { afterEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_DISPLAY_SETTINGS, createDisplaySettingsStore, parseDisplaySettings } from './display-settings';

afterEach(() => vi.restoreAllMocks());

function memoryStorage(): Pick<Storage, 'getItem' | 'setItem'> {
  const items = new Map<string, string>();
  return {
    getItem: (key) => items.get(key) ?? null,
    setItem: (key, value) => void items.set(key, value),
  };
}

describe('parseDisplaySettings', () => {
  it.each(['light', 'dark'])('reads the %s theme', (theme) => {
    expect(parseDisplaySettings(`{"theme":"${theme}"}`)).toEqual({ theme });
  });

  it.each([null, '', 'rubbish', 'null', '3', '"dark"', '[]', '{}', '{"theme":"blue"}', '{"theme":true}'])(
    'uses the light theme for %j',
    (stored) => {
      expect(parseDisplaySettings(stored)).toEqual({ theme: 'light' });
    },
  );
});

describe('createDisplaySettingsStore', () => {
  it('finds the settings again next time', () => {
    const storage = memoryStorage();
    createDisplaySettingsStore(() => storage).set({ theme: 'dark' });
    expect(createDisplaySettingsStore(() => storage).get()).toEqual({ theme: 'dark' });
  });

  it('keeps settings in memory when storage is blocked', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const store = createDisplaySettingsStore(() => {
      throw new Error('Blocked');
    });
    expect(store.get()).toEqual(DEFAULT_DISPLAY_SETTINGS);
    store.set({ theme: 'dark' });
    expect(store.get()).toEqual({ theme: 'dark' });
    expect(warn).toHaveBeenCalledTimes(2);
  });
});
