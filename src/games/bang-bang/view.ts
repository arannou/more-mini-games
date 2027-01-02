import { button, el } from '../../dom';
import {
  ANGLE_LIMITS,
  STEPS,
  VELOCITY_LIMITS,
  opponentOf,
  type MatchView,
  type Player,
  type Setting,
  type Step,
} from './rules';

export const PLAYER_NAMES: Record<Player, string> = { red: 'Red', green: 'Green' };

export interface FireControlActions {
  readonly adjust: (setting: Setting, direction: 1 | -1, step: Step) => void;
  readonly fire: () => void;
  readonly openMenu: () => void;
}

/** The page elements around the canvas: status bar, play area and fire control. */
export interface GameView {
  readonly root: HTMLElement;
  /** Space available for the play area. */
  readonly field: HTMLElement;
  /** The play area itself, which holds the canvas. */
  readonly stage: HTMLElement;
  /** Shows whose turn it is, what happens, and the settings of the active cannon. */
  update(match: MatchView): void;
}

interface SettingControl {
  readonly element: HTMLElement;
  show(value: number, canChange: boolean): void;
}

export function createView(useTouch: boolean, actions: FireControlActions): GameView {
  const status = el('p', 'bang-status');
  status.setAttribute('role', 'status');
  const stage = el('div', 'bang-stage');
  const field = el('div', 'bang-field', stage);

  let step: Step = 1;
  const stepChoice = el('fieldset', 'bang-steps', el('legend', '', 'Step'));
  const stepOptions = el('div', 'bang-step-options');
  for (const value of STEPS) {
    const radio = el('input');
    radio.type = 'radio';
    radio.name = 'bang-step';
    radio.checked = value === step;
    radio.addEventListener('change', () => {
      step = value;
    });
    stepOptions.append(el('label', '', radio, el('span', '', String(value))));
  }
  stepChoice.append(stepOptions);

  const settings: Record<Setting, SettingControl> = {
    angle: settingControl('Angle', '°', ANGLE_LIMITS, (direction) => actions.adjust('angle', direction, step)),
    velocity: settingControl('Velocity', '', VELOCITY_LIMITS, (direction) =>
      actions.adjust('velocity', direction, step),
    ),
  };
  const fireButton = button('bang-fire', 'Fire!', actions.fire);
  const controlTitle = el('h2');
  const fireControl = el(
    'section',
    'bang-control',
    controlTitle,
    settings.angle.element,
    settings.velocity.element,
    stepChoice,
    fireButton,
  );

  const root = el(
    'section',
    useTouch ? 'bang bang-touch' : 'bang',
    el('header', 'bang-bar', status, button('bang-menu-button', 'Menu', actions.openMenu)),
    field,
    fireControl,
  );
  root.tabIndex = -1;
  root.setAttribute('aria-label', 'Bang! Bang!');

  let shown = '';
  return {
    root,
    field,
    stage,
    update(match) {
      const { active, phase } = match;
      const { angle, velocity } = match.cannons[active];
      const message = describe(match);
      // Called on every frame, so the page is only touched when something changed.
      const state = [active, phase, angle, velocity, message].join();
      if (state === shown) return;
      shown = state;

      const canPlay = phase === 'aiming';
      root.dataset['player'] = active;
      if (status.textContent !== message) status.textContent = message;
      controlTitle.textContent = `${PLAYER_NAMES[active]} cannon fire control`;
      settings.angle.show(angle, canPlay);
      settings.velocity.show(velocity, canPlay);
      // Not `disabled`, which would lose the focus at every shot.
      fireButton.setAttribute('aria-disabled', String(!canPlay));
    },
  };
}

function settingControl(
  label: string,
  unit: string,
  { min, max }: { readonly min: number; readonly max: number },
  onPress: (direction: 1 | -1) => void,
): SettingControl {
  const value = el('output');
  const less = button('bang-adjust', '\u2212', () => onPress(-1));
  less.setAttribute('aria-label', `Less ${label.toLowerCase()}`);
  const more = button('bang-adjust', '+', () => onPress(1));
  more.setAttribute('aria-label', `More ${label.toLowerCase()}`);
  const element = el('div', 'bang-setting', el('span', 'bang-setting-label', label), less, value, more);
  element.setAttribute('role', 'group');
  element.setAttribute('aria-label', label);
  return {
    element,
    show(current, canChange) {
      const text = `${current.toFixed(1)}${unit}`;
      if (value.textContent !== text) value.textContent = text;
      less.setAttribute('aria-disabled', String(!canChange || current <= min));
      more.setAttribute('aria-disabled', String(!canChange || current >= max));
    },
  };
}

function describe({ phase, active, destroyed, explosion }: MatchView): string {
  const name = PLAYER_NAMES[active];
  if (phase === 'aiming') return `${name}\u2019s turn`;
  if (phase === 'flying') return `${name} fires!`;
  if (destroyed === active) return `${name} hit their own cannon!`;
  if (destroyed === opponentOf(active)) return `${name} hit the ${PLAYER_NAMES[destroyed]} cannon!`;
  return explosion ? `${name} missed` : `${name} missed: out of the play area`;
}
