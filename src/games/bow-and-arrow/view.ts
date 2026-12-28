import { button, el } from '../../dom';
import { ARROW_COUNT, type LevelView } from './rules';

/** The page elements around the canvas: status bar, play area and touch controls. */
export interface GameView {
  readonly root: HTMLElement;
  readonly menuButton: HTMLButtonElement;
  /** Space available for the play area. */
  readonly field: HTMLElement;
  /** The play area itself, which holds the canvas. */
  readonly stage: HTMLElement;
  /** Present on touch devices only. */
  readonly touch?: {
    readonly moveArea: HTMLElement;
    readonly loadButton: HTMLButtonElement;
    readonly shootButton: HTMLButtonElement;
  };
  /** Shows the score, arrows and bow state. */
  update(level: LevelView): void;
}

export function createView(useTouch: boolean): GameView {
  const score = el('strong', '', '0');
  const arrowCount = el('strong');
  const arrowMarks = Array.from({ length: ARROW_COUNT }, () => el('i'));
  const marks = el('span', 'baa-arrow-marks', ...arrowMarks);
  marks.setAttribute('aria-hidden', 'true');
  const menuButton = button('baa-menu-button', 'Menu');

  const stage = el('div', 'baa-stage');
  const field = el('div', 'baa-field', stage);
  const root = el(
    'section',
    useTouch ? 'baa baa-touch' : 'baa',
    el(
      'header',
      'baa-bar',
      el('span', 'baa-level', 'Level 1', el('span', 'baa-level-name', ' – Target practice')),
      el('span', '', 'Score ', score),
      el('span', 'baa-arrows', 'Arrows ', arrowCount, marks),
      menuButton,
    ),
    field,
  );
  root.tabIndex = -1;
  root.setAttribute('aria-label', 'Bow and arrow');

  const touch = useTouch
    ? {
        moveArea: el('div', 'baa-move', el('span', 'baa-move-hint', 'Move')),
        loadButton: button('baa-load', 'Load'),
        shootButton: button('baa-shoot', 'Shoot'),
      }
    : undefined;
  if (touch) {
    const { moveArea, loadButton, shootButton } = touch;
    moveArea.addEventListener('pointerdown', () => moveArea.classList.add('was-used'), { once: true });
    root.append(moveArea, el('div', 'baa-actions', loadButton, shootButton));
  }

  let shownScore = -1;
  let shownArrows = -1;
  let shownBow = '';

  return {
    root,
    menuButton,
    field,
    stage,
    ...(touch && { touch }),
    update(level) {
      if (level.score !== shownScore) {
        shownScore = level.score;
        score.textContent = String(level.score);
      }
      if (level.arrowsLeft !== shownArrows) {
        shownArrows = level.arrowsLeft;
        arrowCount.textContent = String(level.arrowsLeft);
        arrowMarks.forEach((mark, index) => mark.classList.toggle('is-used', index >= level.arrowsLeft));
      }
      if (level.bow !== shownBow) {
        shownBow = level.bow;
        root.dataset['bow'] = level.bow;
        // The control that has something to do stands out.
        touch?.loadButton.setAttribute('aria-disabled', String(level.bow !== 'empty'));
        touch?.shootButton.setAttribute('aria-disabled', String(level.bow === 'empty'));
      }
    },
  };
}
