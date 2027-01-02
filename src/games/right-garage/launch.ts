import { AUTO, Core, Game, Renderer, Scale } from 'phaser';
import type { GameHandle, GameLaunchOptions } from '../types';
import { GameDialog } from './game-dialog';
import './right-garage.css';
import { RoundScene } from './round-scene';
import { Round } from './rules';
import { createView } from './view';
import { pageToWorld } from './viewport';

/** Sharper than this costs a lot of drawing for little visible gain. */
const MAX_PIXEL_RATIO = 2;

export function launch({ container, onQuit, scores }: GameLaunchOptions): GameHandle {
  const useTouch = window.matchMedia('(pointer: coarse)').matches;
  // On an upright phone, the style sheet turns the game a quarter turn clockwise.
  const upright = window.matchMedia('(orientation: portrait)');
  const listeners = new AbortController();
  const { signal } = listeners;

  const view = createView(useTouch);
  const { field } = view;
  container.append(view.root);
  let round = new Round();
  let recordScore = scores.startGame();

  const dialog = new GameDialog(view.root, {
    onRestart: () => {
      round = new Round();
      recordScore = scores.startGame();
    },
    onQuit,
  });
  const openMenu = (): void => {
    if (!dialog.isOpen) dialog.openMenu(round.phase === 'playing');
  };

  const advance = (seconds: number): void => {
    if (dialog.isOpen || document.hidden) return;
    round.update(seconds);
    view.update(round);
    // Kept as soon as the last car arrives, in case the player leaves before the result.
    if (round.phase !== 'playing') recordScore(round.score);
    if (round.phase === 'over') dialog.openResult(round);
  };

  const junctionUnder = (event: PointerEvent): number | undefined => {
    const turned = useTouch && upright.matches;
    const { x, y } = pageToWorld(event, field.getBoundingClientRect(), turned);
    return round.junctionAt(x, y);
  };
  field.addEventListener(
    'pointerdown',
    (event) => {
      if (event.button !== 0 || dialog.isOpen) return;
      const junction = junctionUnder(event);
      if (junction !== undefined) round.toggleJunction(junction);
    },
    { signal },
  );
  field.addEventListener(
    'pointermove',
    (event) => {
      if (event.pointerType !== 'mouse') return;
      field.classList.toggle('is-over-junction', junctionUnder(event) !== undefined);
    },
    { signal },
  );
  view.menuButton.addEventListener('click', openMenu, { signal });
  view.root.addEventListener('contextmenu', (event) => event.preventDefault(), { signal });
  document.addEventListener(
    'visibilitychange',
    () => {
      if (document.hidden) openMenu();
    },
    { signal },
  );

  let game: Game | undefined;
  let resizeObserver: ResizeObserver | undefined;
  let destroyed = false;
  const destroy = (): void => {
    if (destroyed) return;
    destroyed = true;
    listeners.abort();
    resizeObserver?.disconnect();
    game?.destroy(true);
    view.root.remove();
  };

  const requestQuit = (onConfirm: () => void): void => {
    if (destroyed || round.phase !== 'playing') onConfirm();
    else dialog.openQuitConfirmation(onConfirm);
  };

  try {
    view.update(round);
    game = new Game({
      type: AUTO,
      parent: field,
      ...canvasSize(field),
      scale: { mode: Scale.NONE },
      backgroundColor: '#86bd78',
      scene: new RoundScene(advance, () => round),
      // Input is handled by the page elements above.
      input: { keyboard: false, mouse: false, touch: false, gamepad: false },
      audio: { noAudio: true },
      autoFocus: false,
      banner: false,
    });
    game.events.once(Core.Events.DESTROY, releaseGraphicsContext, game);
    const { scale } = game;
    resizeObserver = new ResizeObserver(() => {
      const { width, height } = canvasSize(field);
      if (width !== scale.width || height !== scale.height) scale.resize(width, height);
    });
    resizeObserver.observe(field);
  } catch (error) {
    destroy();
    throw error;
  }

  view.root.focus();
  return { destroy, requestQuit };
}

/**
 * Phaser leaves its WebGL context to the garbage collector, and browsers only
 * allow a few at once, so playing again and again would exhaust them.
 */
function releaseGraphicsContext(this: Game): void {
  if (this.renderer instanceof Renderer.WebGL.WebGLRenderer) {
    this.renderer.gl.getExtension('WEBGL_lose_context')?.loseContext();
  }
}

function canvasSize({ clientWidth, clientHeight }: HTMLElement): { width: number; height: number } {
  const ratio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO);
  return {
    width: Math.max(1, Math.round(clientWidth * ratio)),
    height: Math.max(1, Math.round(clientHeight * ratio)),
  };
}
