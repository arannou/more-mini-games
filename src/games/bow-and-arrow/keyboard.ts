import type { ControlActions, Controls } from './controls';

export type KeyInput = Pick<
  KeyboardEvent,
  'code' | 'key' | 'repeat' | 'ctrlKey' | 'metaKey' | 'altKey' | 'preventDefault'
>;

export interface KeyboardActions extends Pick<ControlActions, 'load' | 'draw' | 'release' | 'cancelDraw'> {
  readonly openMenu: () => void;
}

/** Keys that would press a button, or close a dialog, over and over while held. */
const NEVER_REPEATED = new Set(['Space', 'Enter', 'NumpadEnter', 'Escape']);

/**
 * Up and Down move while held, R loads, Space draws while held and fires when
 * released, M and Escape open the menu.
 *
 * Held keys are recognised by their place (`code`), which cannot change before
 * they are released. Letters are recognised by what they type (`key`), because
 * M is elsewhere on a French keyboard, for example.
 */
export class KeyboardControls implements Controls {
  private readonly held = new Set<string>();
  /** Space went down during play, so letting it go must not press a button of a dialog opened since. */
  private spaceBelongsToPlay = false;

  /** @param isPlaying False while a dialog is open. Its buttons then get the keys. */
  constructor(
    private readonly actions: KeyboardActions,
    private readonly isPlaying: () => boolean,
  ) {}

  /** Where the archer is being moved: -1 is up, 1 is down. */
  get direction(): number {
    return Number(this.held.has('ArrowDown')) - Number(this.held.has('ArrowUp'));
  }

  keyDown(event: KeyInput): void {
    const { code } = event;
    const playing = this.isPlaying();
    // macOS does not report keys released while Command is down, so they would stay held.
    if (event.metaKey) this.reset();
    if (event.repeat) {
      if (NEVER_REPEATED.has(code) || (playing && isMoveKey(code) && !hasModifier(event))) event.preventDefault();
      return;
    }
    if (code === 'Space') this.spaceBelongsToPlay = playing;
    if (!playing || hasModifier(event)) return;

    const run = this.actionFor(event);
    if (!run) return;
    // Keeps the page from scrolling, the Menu button from being pressed by
    // Space, and Escape from closing the menu it has just opened.
    event.preventDefault();
    run();
  }

  keyUp(event: Pick<KeyInput, 'code' | 'preventDefault'>): void {
    const { code } = event;
    if (code === 'Space' && (this.isPlaying() || this.spaceBelongsToPlay)) event.preventDefault();
    if (this.held.delete(code) && code === 'Space') this.actions.release();
  }

  reset(): void {
    const wasDrawing = this.held.has('Space');
    this.held.clear();
    if (wasDrawing) this.actions.cancelDraw();
  }

  private actionFor({ code, key }: KeyInput): (() => void) | undefined {
    if (isMoveKey(code)) return () => this.held.add(code);
    if (code === 'Space') {
      return () => {
        this.held.add(code);
        this.actions.draw();
      };
    }
    switch (key.toLowerCase()) {
      case 'r':
        return this.actions.load;
      case 'm':
      case 'escape':
        return this.actions.openMenu;
      default:
        return undefined;
    }
  }
}

function isMoveKey(code: string): boolean {
  return code === 'ArrowUp' || code === 'ArrowDown';
}

function hasModifier({ ctrlKey, metaKey, altKey }: KeyInput): boolean {
  return ctrlKey || metaKey || altKey;
}
