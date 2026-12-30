import { beforeEach, describe, expect, it, vi } from 'vitest';
import { KeyboardControls, type KeyInput } from './keyboard';
import { Level } from './rules';

let level: Level;
let playing: boolean;
let keyboard: KeyboardControls;
const openMenu = vi.fn(() => {
  keyboard.reset();
  playing = false;
});

/** Sends a key and tells whether the browser's own reaction to it was prevented. */
function send(type: 'keyDown' | 'keyUp', code: string, options: Partial<KeyInput> = {}): boolean {
  const preventDefault = vi.fn();
  const key = code === 'Space' ? ' ' : code.replace(/^Key/, '').toLowerCase();
  keyboard[type]({ code, key, repeat: false, ctrlKey: false, metaKey: false, altKey: false, ...options, preventDefault });
  return preventDefault.mock.calls.length > 0;
}
const down = (code: string, options?: Partial<KeyInput>): boolean => send('keyDown', code, options);
const up = (code: string, options?: Partial<KeyInput>): boolean => send('keyUp', code, options);

beforeEach(() => {
  level = new Level(540);
  playing = true;
  openMenu.mockClear();
  keyboard = new KeyboardControls(
    {
      load: () => level.load(),
      draw: () => level.draw(),
      release: () => level.release(),
      cancelDraw: () => level.cancelDraw(),
      openMenu,
    },
    () => playing,
  );
});

describe('moving', () => {
  it('moves while an arrow key is held, and not when both are', () => {
    expect(down('ArrowUp')).toBe(true);
    expect(keyboard.direction).toBe(-1);
    down('ArrowDown');
    expect(keyboard.direction).toBe(0);
    up('ArrowUp');
    expect(keyboard.direction).toBe(1);
    up('ArrowDown');
    expect(keyboard.direction).toBe(0);
  });

  it('keeps the page still while a key repeats', () => {
    down('ArrowDown');
    expect(down('ArrowDown', { repeat: true })).toBe(true);
  });

  it('keeps the bow drawn', () => {
    level.load();
    down('Space');
    down('ArrowUp');
    up('ArrowUp');
    expect(level.bow).toBe('drawn');
  });

  it('stops when Command is pressed, as macOS then hides the release', () => {
    down('ArrowUp');
    down('MetaLeft', { metaKey: true });
    expect(keyboard.direction).toBe(0);
  });
});

describe('loading and shooting', () => {
  it('loads with R, draws with Space and fires on release', () => {
    down('KeyR');
    expect(level.bow).toBe('loaded');
    expect(down('Space')).toBe(true);
    expect(level.bow).toBe('drawn');
    expect(down('Space', { repeat: true })).toBe(true);
    expect(level.flyingArrows).toHaveLength(0);
    expect(up('Space')).toBe(true);
    expect(level.flyingArrows).toHaveLength(1);
  });

  it('does not load again while R is held', () => {
    down('KeyR', { repeat: true });
    expect(level.bow).toBe('empty');
  });

  it('fires even if a modifier was pressed meanwhile', () => {
    level.load();
    down('Space');
    up('Space', { ctrlKey: true });
    expect(level.flyingArrows).toHaveLength(1);
  });

  it('leaves the bow drawn with the mouse alone', () => {
    level.load();
    level.draw();
    keyboard.reset();
    up('Space');
    expect(level.bow).toBe('drawn');
  });
});

describe('letters', () => {
  it('follow what the key types, in either case', () => {
    down('Semicolon', { key: 'm' });
    expect(openMenu).toHaveBeenCalledOnce();
    playing = true;
    down('KeyM', { key: ',' });
    expect(openMenu).toHaveBeenCalledOnce();
    down('KeyR', { key: 'R' });
    expect(level.bow).toBe('loaded');
  });

  it.each(['ctrlKey', 'metaKey', 'altKey'] as const)('are left to the browser with %s', (modifier) => {
    expect(down('KeyR', { [modifier]: true })).toBe(false);
    expect(down('KeyM', { [modifier]: true })).toBe(false);
    expect(level.bow).toBe('empty');
    expect(openMenu).not.toHaveBeenCalled();
  });
});

describe('menu and dialogs', () => {
  it.each(['KeyM', 'Escape'])('%s opens the menu, dropping every held key without firing', (code) => {
    level.load();
    down('Space');
    down('ArrowUp');
    expect(down(code)).toBe(true);
    expect(openMenu).toHaveBeenCalledOnce();
    expect(level.bow).toBe('loaded');
    expect(keyboard.direction).toBe(0);
    // Space is let go in the dialog, then the menu is closed.
    expect(up('Space')).toBe(true);
    playing = true;
    expect(level.arrowsLeft).toBe(15);
    expect(level.flyingArrows).toHaveLength(0);
  });

  it('leaves the keys to the dialog', () => {
    playing = false;
    level.load();
    for (const code of ['Space', 'Enter', 'Escape', 'ArrowUp', 'KeyM', 'KeyR']) {
      expect(down(code)).toBe(false);
      expect(up(code)).toBe(false);
    }
    expect(level.bow).toBe('loaded');
    expect(openMenu).not.toHaveBeenCalled();
  });

  it.each(['Space', 'Enter', 'Escape'])('does not let %s repeat in a dialog', (code) => {
    playing = false;
    expect(down(code, { repeat: true })).toBe(true);
  });

  it('does not fire when a key pressed in a dialog is released after it', () => {
    playing = false;
    down('Space');
    playing = true;
    level.load();
    level.draw();
    expect(up('Space')).toBe(true);
    expect(level.bow).toBe('drawn');
  });

  it('never lets Space press a button during play, but leaves Enter', () => {
    expect(down('Space')).toBe(true);
    expect(up('Space')).toBe(true);
    expect(up('Space', { ctrlKey: true })).toBe(true);
    expect(down('Enter')).toBe(false);
  });
});
