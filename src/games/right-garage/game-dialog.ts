import { button, el } from '../../dom';
import type { RoundView } from './rules';

export interface DialogActions {
  /** Starts a new round. */
  readonly onRestart: () => void;
  readonly onQuit: () => void;
}

/** The game's menu, quit confirmation and result, shown one at a time in a modal dialog. */
export class GameDialog {
  private readonly element = el('dialog', 'rg-dialog');
  private readonly heading = el('h2');
  private readonly body = el('div', 'rg-dialog-body');
  /** What Escape or a system back gesture does. The result has to be answered. */
  private dismiss: (() => void) | undefined;

  constructor(
    parent: HTMLElement,
    private readonly actions: DialogActions,
  ) {
    this.heading.id = 'rg-dialog-title';
    this.element.setAttribute('aria-labelledby', this.heading.id);
    this.element.append(this.heading, this.body);
    this.element.addEventListener('cancel', (event) => {
      event.preventDefault();
      this.dismiss?.();
    });
    // Browsers may close a dialog despite the above when asked twice in a row.
    this.element.addEventListener('close', () => {
      if (!this.isOpen || this.element.open || !this.element.isConnected) return;
      if (this.dismiss) this.dismiss();
      else this.element.showModal();
    });
    parent.append(this.element);
  }

  /** Whether the game is waiting for an answer. */
  isOpen = false;

  /** @param mustConfirm Whether quitting now would lose points. */
  openMenu(mustConfirm: boolean): void {
    const resume = (): void => this.close();
    const quit = (): void => {
      if (mustConfirm) this.openQuitConfirmation(this.actions.onQuit);
      else this.close(this.actions.onQuit);
    };
    this.show('Menu', resume, [
      button('rg-button rg-button-main', 'Resume', resume),
      button('rg-button', 'Quit', quit),
    ]);
  }

  openResult({ level, score, correctCount, carCount, mistakes }: RoundView): void {
    this.show(`Level ${level} finished`, undefined, [
      el('p', 'rg-final-score', `Score: ${score}`),
      el('p', '', `Cars in the right garage: ${correctCount} of ${carCount}`),
      el('p', '', `Mistakes: ${mistakes}`),
      button('rg-button rg-button-main', 'Play again', () => this.close(this.actions.onRestart)),
      button('rg-button', 'Quit', () => this.close(this.actions.onQuit)),
    ]);
  }

  /** Replaces whatever is showing, including an earlier confirmation. */
  openQuitConfirmation(onConfirm: () => void): void {
    const keepPlaying = (): void => this.close();
    this.show('Quit this game?', keepPlaying, [
      el('p', '', 'Your points from this round will be lost.'),
      button('rg-button rg-button-main', 'Keep playing', keepPlaying),
      button('rg-button', 'Quit game', () => this.close(onConfirm)),
    ]);
  }

  private show(title: string, dismiss: (() => void) | undefined, content: HTMLElement[]): void {
    this.heading.textContent = title;
    this.dismiss = dismiss;
    this.body.replaceChildren(...content);
    this.isOpen = true;
    if (!this.element.open) this.element.showModal();
    this.body.querySelector('button')?.focus();
  }

  private close(then?: () => void): void {
    this.isOpen = false;
    this.element.close();
    then?.();
  }
}
