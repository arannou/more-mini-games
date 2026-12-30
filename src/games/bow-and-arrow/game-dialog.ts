import { button, el } from '../../dom';
import type { LevelView } from './rules';

export interface DialogActions {
  readonly onResume: () => void;
  readonly onNextLevel: () => void;
  /** Starts the lost level again, with the score it started with. */
  readonly onRetry: () => void;
  /** Starts a new game at the first level. */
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
      button('baa-button', 'Quit', () => this.openQuitConfirmation(this.actions.onQuit)),
    ]);
  }

  openResult(level: LevelView): void {
    const won = level.phase === 'won';
    const target = level.bubbles.length > 0 ? 'bubble' : 'red balloon';
    const restart = (): void => this.close(this.actions.onRestart);
    const main = (label: string, onClick: () => void): HTMLElement =>
      button('baa-button baa-button-main', label, onClick);
    const quit = button('baa-button', 'Quit', () => this.close(this.actions.onQuit));
    let choices: HTMLElement[];
    if (won && !level.isLast) {
      choices = [main('Next level', () => this.close(this.actions.onNextLevel)), quit];
    } else if (!won && level.number > 1) {
      choices = [
        main(`Retry level ${level.number}`, () => this.close(this.actions.onRetry)),
        el('div', 'baa-dialog-row', button('baa-button', 'New game', restart), quit),
      ];
    } else {
      choices = [main('Play again', restart), quit];
    }
    this.show(won ? `Level ${level.number} complete!` : 'Out of arrows', undefined, [
      el('p', 'baa-final-score', `Total score: ${level.score}`),
      ...(won ? [] : [el('p', '', `You ran out of arrows before popping every ${target}.`)]),
      el('p', '', describePoints(level)),
      ...choices,
    ]);
  }

  /** Replaces whatever is showing, including an earlier confirmation. */
  openQuitConfirmation(onConfirm: () => void): void {
    const keepPlaying = (): void => this.close(this.actions.onResume);
    this.show('Quit this game?', keepPlaying, [
      el('p', '', 'Your points from this level will be lost.'),
      button('baa-button baa-button-main', 'Keep playing', keepPlaying),
      button('baa-button', 'Quit game', () => this.close(onConfirm)),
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

/** What this level alone brought, whatever the score carried over. */
function describePoints({ number, score, startScore, bonus, arrowsLeft, balloons, phase }: LevelView): string {
  const yellowPopped = balloons.filter(
    ({ color, status }) => color === 'yellow' && (status === 'falling' || status === 'gone'),
  ).length;
  const bonusText = phase === 'won' ? `, including a bonus of ${bonus} for ${count(arrowsLeft, 'arrow')} left` : '';
  const yellowText = yellowPopped > 0 ? ` You popped ${count(yellowPopped, 'yellow balloon')}.` : '';
  return `Level ${number}: ${formatPoints(score - startScore)}${bonusText}.${yellowText}`;
}

function formatPoints(points: number): string {
  // A real minus sign, which screen readers do not skip as they may a hyphen.
  return `${points < 0 ? '\u2212' : ''}${count(Math.abs(points), 'point')}`;
}

function count(amount: number, noun: string): string {
  return `${amount} ${noun}${amount === 1 ? '' : 's'}`;
}
