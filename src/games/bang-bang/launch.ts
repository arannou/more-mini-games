import { AUTO, Core, Game, Renderer, Scale } from 'phaser';
import type { GameHandle, GameLaunchOptions } from '../types';
import './bang-bang.css';
import { GameDialog } from './game-dialog';
import { MatchScene } from './match-scene';
import { Match, WORLD_WIDTH } from './rules';
import { createView, type GameView } from './view';

/** Sharper than this costs a lot of drawing for little visible gain. */
const MAX_PIXEL_RATIO = 2;
/** Shortest and tallest views of the play area, in world units. Extra height is sky. */
const MIN_VIEW_HEIGHT = 300;
const MAX_VIEW_HEIGHT = 720;

interface StageSize {
  readonly width: number;
  readonly height: number;
  readonly viewHeight: number;
}

export function launch({ container, onQuit }: GameLaunchOptions): GameHandle {
  const useTouch = window.matchMedia('(pointer: coarse)').matches;
  let match = new Match();

  const view = createView(useTouch, {
    adjust: (setting, direction, step) => match.adjust(setting, direction, step),
    fire: () => match.fire(),
    openMenu: () => {
      if (!dialog.isOpen) dialog.openMenu();
    },
  });
  container.append(view.root);
  let stageSize = fitStage(view);

  const dialog = new GameDialog(view.root, {
    onPlayAgain: () => {
      // The player who lost shoots first.
      match = new Match(match.destroyed);
    },
    onQuit,
  });

  const advance = (seconds: number): void => {
    if (!dialog.isOpen) match.update(seconds);
    view.update(match);
    if (match.phase === 'over' && match.destroyed && !dialog.isOpen) {
      dialog.openResult(match.destroyed, match.active);
    }
  };

  view.root.addEventListener('contextmenu', (event) => event.preventDefault());

  let game: Game | undefined;
  let resizeObserver: ResizeObserver | undefined;
  let destroyed = false;
  const destroy = (): void => {
    if (destroyed) return;
    destroyed = true;
    resizeObserver?.disconnect();
    game?.destroy(true);
    view.root.remove();
  };

  const requestQuit = (onConfirm: () => void): void => {
    if (destroyed || match.phase === 'over') onConfirm();
    else dialog.openQuitConfirmation(onConfirm);
  };

  try {
    view.update(match);
    game = new Game({
      type: AUTO,
      parent: view.stage,
      ...canvasSize(stageSize),
      scale: { mode: Scale.NONE },
      backgroundColor: '#8ccbe8',
      scene: new MatchScene(
        advance,
        () => match,
        () => stageSize.viewHeight,
      ),
      // Input is handled by the page elements above.
      input: { keyboard: false, mouse: false, touch: false, gamepad: false },
      audio: { noAudio: true },
      autoFocus: false,
      banner: false,
    });
    game.events.once(Core.Events.DESTROY, releaseGraphicsContext, game);
    const { scale } = game;
    resizeObserver = new ResizeObserver(() => {
      stageSize = fitStage(view);
      const { width, height } = canvasSize(stageSize);
      if (width !== scale.width || height !== scale.height) scale.resize(width, height);
    });
    resizeObserver.observe(view.field);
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

/** Gives the stage the largest supported shape that fits in the field. */
function fitStage({ field, stage }: GameView): StageSize {
  const fieldWidth = Math.max(1, field.clientWidth);
  const fieldHeight = Math.max(1, field.clientHeight);
  const shape = (fieldHeight / fieldWidth) * WORLD_WIDTH;
  const viewHeight = Math.min(Math.max(shape, MIN_VIEW_HEIGHT), MAX_VIEW_HEIGHT);
  const width = Math.min(fieldWidth, (fieldHeight / viewHeight) * WORLD_WIDTH);
  const height = (width * viewHeight) / WORLD_WIDTH;
  stage.style.width = `${width}px`;
  stage.style.height = `${height}px`;
  return { width, height, viewHeight };
}

function canvasSize({ width, height }: StageSize): { width: number; height: number } {
  const ratio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO);
  return { width: Math.max(1, Math.round(width * ratio)), height: Math.max(1, Math.round(height * ratio)) };
}
