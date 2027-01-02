import { button, el } from '../../dom';
import { opponentOf, type Player } from './rules';
import { PLAYER_NAMES } from './view';

export interface DialogActions {
  /** Starts a new match. */
  readonly onPlayAgain: () => void;
  readonly onQuit: () => void;
}

/** The game's menu, quit confirmation and result, shown one at a time in a modal dialog. */
export class GameDialog {
  /** Whether the game is waiting for an answer. */
  isOpen = false;
  private readonly element = el('dialog', 'bang-dialog');
  private readonly heading = el('h2');
  private readonly body = el('div', 'bang-dialog-body');
  /** What Escape or a system back gesture does. The result has to be answered. */
  private dismiss: (() => void) | undefined;

  constructor(
    parent: HTMLElement,
    private readonly actions: DialogActions,
  ) {
    this.heading.id = 'bang-dialog-title';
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

  openMenu(): void {
    const resume = (): void => this.close();
    this.show('Menu', resume, [
      button('bang-button bang-button-main', 'Resume', resume),
      button('bang-button', 'Quit', () => this.openQuitConfirmation(this.actions.onQuit)),
    ]);
  }

  openResult(destroyed: Player, shooter: Player): void {
    const winner = PLAYER_NAMES[opponentOf(destroyed)];
    const loser = PLAYER_NAMES[destroyed];
    this.show(`${winner} wins!`, undefined, [
      el('p', '', destroyed === shooter ? `${loser} hit their own cannon.` : `${winner} destroyed the ${loser} cannon.`),
      button('bang-button bang-button-main', 'Play again', () => this.close(this.actions.onPlayAgain)),
      button('bang-button', 'Quit', () => this.close(this.actions.onQuit)),
    ]);
  }

  /** Replaces whatever is showing, including an earlier confirmation. */
  openQuitConfirmation(onConfirm: () => void): void {
    const keepPlaying = (): void => this.close();
    this.show('Quit this match?', keepPlaying, [
      el('p', '', 'This match will be lost.'),
      button('bang-button bang-button-main', 'Keep playing', keepPlaying),
      button('bang-button', 'Quit match', () => this.close(onConfirm)),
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
