import { button, el } from '../../dom';
import type { LevelView } from './rules';

export interface DialogActions {
  readonly onResume: () => void;
  readonly onRestart: () => void;
  readonly onQuit: () => void;
}

/** The game's menu, quit confirmation and result, shown one at a time in a modal dialog. */
export class GameDialog {
  private readonly element = el('dialog', 'baa-dialog');
  private readonly heading = el('h2');
  private readonly body = el('div', 'baa-dialog-body');
  /** What Escape or a system back gesture does. The result has to be answered. */
  private dismiss: (() => void) | undefined;

  constructor(
    parent: HTMLElement,
    private readonly actions: DialogActions,
  ) {
    this.heading.id = 'baa-dialog-title';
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

  openMenu(): void {
    const resume = (): void => this.close(this.actions.onResume);
    this.show('Menu', resume, [
      button('baa-button baa-button-main', 'Resume', resume),
      button('baa-button', 'Quit', () => this.openQuitConfirmation()),
    ]);
  }

  openResult(level: LevelView): void {
    const won = level.phase === 'won';
    const popped = level.score - level.bonus;
    const details = won
      ? `${popped} points for balloons, and a bonus of ${level.bonus} for ${countArrows(level.arrowsLeft)} left.`
      : 'You ran out of arrows before popping every balloon.';
    this.show(won ? 'Level complete!' : 'Out of arrows', undefined, [
      el('p', 'baa-final-score', `Score: ${level.score}`),
      el('p', '', details),
      button('baa-button baa-button-main', 'Play again', () => this.close(this.actions.onRestart)),
      button('baa-button', 'Quit', () => this.close(this.actions.onQuit)),
    ]);
  }

  private openQuitConfirmation(): void {
    const keepPlaying = (): void => this.close(this.actions.onResume);
    this.show('Quit this game?', keepPlaying, [
      el('p', '', 'Your score will be lost.'),
      button('baa-button baa-button-main', 'Keep playing', keepPlaying),
      button('baa-button', 'Quit game', () => this.close(this.actions.onQuit)),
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

  private close(then: () => void): void {
    this.isOpen = false;
    this.element.close();
    then();
  }
}

function countArrows(count: number): string {
  return count === 1 ? '1 arrow' : `${count} arrows`;
}
