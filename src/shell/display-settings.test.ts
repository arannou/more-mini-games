import { afterEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_DISPLAY_SETTINGS, createDisplaySettingsStore, parseDisplaySettings } from './display-settings';

afterEach(() => vi.restoreAllMocks());

function memoryStorage(): Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> {
  const items = new Map<string, string>();
  return {
    getItem: (key) => items.get(key) ?? null,
    setItem: (key, value) => void items.set(key, value),
    removeItem: (key) => void items.delete(key),
  };
}

describe('parseDisplaySettings', () => {
  it.each(['device', 'light', 'dark'])('reads the %s theme', (theme) => {
    expect(parseDisplaySettings(`{"theme":"${theme}"}`)).toEqual({ theme });
  });

  it.each([null, '', 'rubbish', 'null', '3', '"dark"', '[]', '{}', '{"theme":"blue"}', '{"theme":true}'])(
    'follows the device for %j',
    (stored) => {
      expect(parseDisplaySettings(stored)).toEqual({ theme: 'device' });
    },
  );
});

describe('createDisplaySettingsStore', () => {
  it('finds the settings again next time', () => {
    const storage = memoryStorage();
    createDisplaySettingsStore(() => storage).set({ theme: 'dark' });
    expect(createDisplaySettingsStore(() => storage).get()).toEqual({ theme: 'dark' });
  });

  it('goes back to the default once cleared', () => {
    const storage = memoryStorage();
    const store = createDisplaySettingsStore(() => storage);
    store.set({ theme: 'dark' });
    expect(store.clear()).toBe(true);
    expect(store.get()).toEqual(DEFAULT_DISPLAY_SETTINGS);
    expect(createDisplaySettingsStore(() => storage).get()).toEqual(DEFAULT_DISPLAY_SETTINGS);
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
