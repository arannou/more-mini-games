import { AUTO, Core, Game, Renderer, Scale } from 'phaser';
import type { GameHandle, GameLaunchOptions } from '../types';
import { attachMouseControls, attachTouchControls, type ControlActions } from './controls';
import './bow-and-arrow.css';
import { GameDialog } from './game-dialog';
import { createGameSounds } from './game-sounds';
import { KeyboardControls } from './keyboard';
import { LevelScene } from './level-scene';
import { Level, MAX_STEP_SECONDS, WORLD_WIDTH, clampWorldHeight } from './rules';
import { createView, type GameView } from './view';

/** Sharper than this costs a lot of drawing for little visible gain. */
const MAX_PIXEL_RATIO = 2;
/** Share of the move area's height that takes the archer from one edge to the other. */
const MOVE_AREA_SHARE = 0.75;
/** World units per second the archer moves while an arrow key is held. */
const KEY_MOVE_SPEED = 300;

interface StageSize {
  readonly width: number;
  readonly height: number;
  readonly worldHeight: number;
}

export function launch({ container, onQuit, sound, scores }: GameLaunchOptions): GameHandle {
  const useTouch = window.matchMedia('(pointer: coarse)').matches;
  // On an upright phone, the style sheet turns the game a quarter turn clockwise.
  const upright = window.matchMedia('(orientation: portrait)');
  const listeners = new AbortController();
  const { signal } = listeners;

  const view = createView(useTouch);
  container.append(view.root);
  let stageSize = fitStage(view);
  let level = new Level(stageSize.worldHeight);
  let recordScore = scores.startGame();
  let { best } = scores;

  const sounds = createGameSounds(sound, signal);

  const dialog = new GameDialog(view.root, {
    onResume: () => {},
    onNextLevel: () => {
      level = new Level(stageSize.worldHeight, level.number + 1, level.score);
    },
    onRetry: () => {
      level = new Level(stageSize.worldHeight, level.number, level.startScore);
    },
    onRestart: () => {
      level = new Level(stageSize.worldHeight);
      recordScore = scores.startGame();
    },
    onQuit,
  });

  const actions: ControlActions = {
    load: () => level.load(),
    draw: () => level.draw(),
    release: () => level.release(),
    cancelDraw: () => level.cancelDraw(),
    move: (pixels) => {
      const unitsPerPixel = view.touch
        ? level.height / (view.touch.moveArea.clientHeight * MOVE_AREA_SHARE)
        : WORLD_WIDTH / stageSize.width;
      level.moveArcher(pixels * unitsPerPixel);
    },
  };
  const pointer = view.touch
    ? attachTouchControls(view.touch, actions, (event) => (upright.matches ? -event.clientX : event.clientY), signal)
    : attachMouseControls(view.field, actions, signal);
  const keyboard = new KeyboardControls({ ...actions, openMenu: () => openMenu() }, () => !dialog.isOpen);
  const controls = {
    reset: (): void => {
      pointer.reset();
      keyboard.reset();
    },
  };

  const openMenu = (): void => {
    if (dialog.isOpen) return;
    controls.reset();
    dialog.openMenu();
  };

  const advance = (seconds: number): void => {
    if (!dialog.isOpen && !document.hidden) {
      level.moveArcher(keyboard.direction * KEY_MOVE_SPEED * Math.min(seconds, MAX_STEP_SECONDS));
      level.update(seconds);
    }
    sounds.update(level, dialog.isOpen);
    // Not kept yet: a penalty may still lower the score.
    view.update(level, Math.max(best, level.score));
    if (level.phase !== 'playing' && !dialog.isOpen) {
      controls.reset();
      recordScore(level.score);
      best = Math.max(best, level.score);
      dialog.openResult(level);
    }
  };

  view.menuButton.addEventListener('click', openMenu, { signal });
  view.root.addEventListener('contextmenu', (event) => event.preventDefault(), { signal });
  window.addEventListener('keydown', (event) => keyboard.keyDown(event), { signal });
  window.addEventListener('keyup', (event) => keyboard.keyUp(event), { signal });
  window.addEventListener('blur', () => controls.reset(), { signal });
  // Turning the phone changes the direction fingers are measured in.
  upright.addEventListener('change', () => controls.reset(), { signal });
  document.addEventListener(
    'visibilitychange',
    () => {
      if (document.hidden) openMenu();
    },
    { signal },
  );

  const requestQuit = (onConfirm: () => void): void => {
    if (destroyed || level.phase !== 'playing') {
      onConfirm();
      return;
    }
    controls.reset();
    dialog.openQuitConfirmation(onConfirm);
  };

  let game: Game | undefined;
  let resizeObserver: ResizeObserver | undefined;
  let destroyed = false;
  const destroy = (): void => {
    if (destroyed) return;
    destroyed = true;
    listeners.abort();
    sounds.destroy();
    controls.reset();
    resizeObserver?.disconnect();
    game?.destroy(true);
    view.root.remove();
  };

  try {
    view.update(level, best);
    game = new Game({
      type: AUTO,
      parent: view.stage,
      ...canvasSize(stageSize),
      scale: { mode: Scale.NONE },
      backgroundColor: '#8ccbe8',
      scene: new LevelScene(advance, () => level),
      // Input is handled by the page elements above, and sounds are made by game-sounds.ts.
      input: { keyboard: false, mouse: false, touch: false, gamepad: false },
      audio: { noAudio: true },
      autoFocus: false,
      banner: false,
    });
    game.events.once(Core.Events.DESTROY, releaseGraphicsContext, game);
    const { scale } = game;
    resizeObserver = new ResizeObserver(() => {
      stageSize = fitStage(view);
      level.resize(stageSize.worldHeight);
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
  const worldHeight = clampWorldHeight((fieldHeight / fieldWidth) * WORLD_WIDTH);
  const width = Math.min(fieldWidth, (fieldHeight / worldHeight) * WORLD_WIDTH);
  const height = (width * worldHeight) / WORLD_WIDTH;
  stage.style.width = `${width}px`;
  stage.style.height = `${height}px`;
  return { width, height, worldHeight };
}

function canvasSize({ width, height }: StageSize): { width: number; height: number } {
  const ratio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO);
  return { width: Math.max(1, Math.round(width * ratio)), height: Math.max(1, Math.round(height * ratio)) };
}
