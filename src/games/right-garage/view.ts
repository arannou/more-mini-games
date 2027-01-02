import { button, el } from '../../dom';
import type { RoundView } from './rules';

/** The page elements around the canvas: status bar and play area. */
export interface GameView {
  readonly root: HTMLElement;
  readonly menuButton: HTMLButtonElement;
  /** The play area, which holds the canvas. */
  readonly field: HTMLElement;
  /** Shows the level, score, mistakes and cars left. */
  update(round: RoundView): void;
}

export function createView(useTouch: boolean): GameView {
  const level = el('strong');
  const score = el('strong');
  const mistakes = el('strong');
  const carsLeft = el('strong');
  const menuButton = button('rg-menu-button', 'Menu');
  const field = el('div', 'rg-field');
  const root = el(
    'section',
    useTouch ? 'rg rg-touch' : 'rg',
    el(
      'header',
      'rg-bar',
      el('span', '', 'Level ', level),
      el('span', '', 'Score ', score),
      el('span', '', 'Mistakes ', mistakes),
      el('span', '', 'Cars left ', carsLeft),
      menuButton,
    ),
    field,
  );
  root.tabIndex = -1;
  root.setAttribute('aria-label', 'Right Garage');

  const show = (element: HTMLElement, value: number): void => {
    const text = String(value);
    if (element.textContent !== text) element.textContent = text;
  };

  return {
    root,
    menuButton,
    field,
    update(round) {
      show(level, round.level);
      show(score, round.score);
      show(mistakes, round.mistakes);
      show(carsLeft, round.carsLeft);
    },
  };
}
