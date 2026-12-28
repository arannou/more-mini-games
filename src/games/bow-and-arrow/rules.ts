/**
 * Rules of Bow and Arrow, level 1. No rendering, no browser API.
 *
 * Distances are in world units: the play area is always WORLD_WIDTH wide, and
 * its height depends on the shape of the screen. Y grows downwards.
 */

export const WORLD_WIDTH = 960;
export const MIN_WORLD_HEIGHT = 440;
export const MAX_WORLD_HEIGHT = 1200;

export const BALLOON_COUNT = 15;
export const ARROW_COUNT = 15;

export const BALLOON_RADIUS_X = 21;
export const BALLOON_RADIUS_Y = 26;
/** Length of the knot and string hanging below a balloon. */
export const BALLOON_TAIL = 30;
export const BALLOON_RISE_SPEED = 45;
export const BALLOON_FALL_SPEED = 190;
export const BALLOON_HIDDEN_SECONDS = 2;
const FIRST_BALLOON_X = 200;
const BALLOON_SPACING = 52;
const FIRST_ROW_Y = 60;

/** X of the arrow tip when it leaves the bow. */
export const ARROW_START_X = 150;
export const ARROW_LENGTH = 70;
export const ARROW_SPEED = 620;

/** Closest the archer's bow hand gets to the top or bottom edge. */
export const ARCHER_MARGIN = 62;

export const RED_BALLOON_POINTS = 5;
export const REMAINING_ARROW_POINTS = 10;

/** A longer frame, such as after a stall, only advances the game by this much. */
export const MAX_STEP_SECONDS = 0.1;

export type BalloonStatus =
  /** Intact and rising. */
  | 'rising'
  /** Intact, waiting above the top before coming back from the bottom. */
  | 'hidden'
  /** Popped and falling. */
  | 'falling'
  /** Popped and fallen out of the play area. */
  | 'gone';

export interface Balloon {
  readonly x: number;
  y: number;
  status: BalloonStatus;
  hiddenSeconds: number;
}

export interface FlyingArrow {
  /** X of the tip. */
  x: number;
  readonly y: number;
}

export type BowState = 'empty' | 'loaded' | 'drawn';
export type LevelPhase = 'playing' | 'won' | 'lost';

export interface LevelView {
  readonly height: number;
  readonly phase: LevelPhase;
  readonly score: number;
  /** Part of the score that came from unused arrows. */
  readonly bonus: number;
  /** Arrows not fired yet, including the one on the bow. */
  readonly arrowsLeft: number;
  readonly bow: BowState;
  readonly archerY: number;
  readonly balloons: readonly Readonly<Balloon>[];
  readonly flyingArrows: readonly Readonly<FlyingArrow>[];
}

export function clampWorldHeight(height: number): number {
  return clamp(height, MIN_WORLD_HEIGHT, MAX_WORLD_HEIGHT);
}

/** The score never goes below zero, whatever the penalty. */
export function addPoints(score: number, points: number): number {
  return Math.max(0, score + points);
}

/**
 * Whether a point moving in a straight line touches an ellipse centred on the
 * origin. Checking the whole path means a fast arrow cannot skip a balloon.
 */
export function pathHitsEllipse(
  startX: number,
  startY: number,
  moveX: number,
  moveY: number,
  radiusX: number,
  radiusY: number,
): boolean {
  // Scale the ellipse to a unit circle, then find the path's closest point to its centre.
  const x = startX / radiusX;
  const y = startY / radiusY;
  const dx = moveX / radiusX;
  const dy = moveY / radiusY;
  const lengthSquared = dx * dx + dy * dy;
  const t = lengthSquared === 0 ? 0 : clamp(-(x * dx + y * dy) / lengthSquared, 0, 1);
  return Math.hypot(x + dx * t, y + dy * t) <= 1;
}

export class Level implements LevelView {
  height: number;
  phase: LevelPhase = 'playing';
  score = 0;
  bonus = 0;
  arrowsLeft = ARROW_COUNT;
  bow: BowState = 'empty';
  archerY: number;
  readonly balloons: Balloon[];
  flyingArrows: FlyingArrow[] = [];

  constructor(height: number) {
    this.height = clampWorldHeight(height);
    this.archerY = this.height / 2;
    this.balloons = Array.from({ length: BALLOON_COUNT }, (_, index) => ({
      x: FIRST_BALLOON_X + index * BALLOON_SPACING,
      y: FIRST_ROW_Y,
      status: 'rising',
      hiddenSeconds: 0,
    }));
  }

  /** Puts an arrow on the bow. Returns false if that is not possible now. */
  load(): boolean {
    if (!this.canUseBow() || this.bow !== 'empty' || this.arrowsLeft === 0) return false;
    this.bow = 'loaded';
    return true;
  }

  /** Draws the bow. Returns false when no arrow is loaded. */
  draw(): boolean {
    if (!this.canUseBow() || this.bow !== 'loaded') return false;
    this.bow = 'drawn';
    return true;
  }

  /** Relaxes the bow and keeps the arrow on it. */
  cancelDraw(): void {
    if (this.bow === 'drawn') this.bow = 'loaded';
  }

  /** Fires the arrow if the bow is drawn. */
  release(): boolean {
    if (this.bow !== 'drawn') return false;
    if (!this.canUseBow()) {
      this.cancelDraw();
      return false;
    }
    this.bow = 'empty';
    this.arrowsLeft -= 1;
    this.flyingArrows.push({ x: ARROW_START_X, y: this.archerY });
    return true;
  }

  moveArcher(distance: number): void {
    if (this.phase !== 'playing' || !Number.isFinite(distance)) return;
    this.archerY = clamp(this.archerY + distance, ARCHER_MARGIN, this.height - ARCHER_MARGIN);
  }

  /** Adapts to a new play area height, for example after rotating a phone. */
  resize(height: number): void {
    if (!Number.isFinite(height)) return;
    this.height = clampWorldHeight(height);
    this.archerY = clamp(this.archerY, ARCHER_MARGIN, this.height - ARCHER_MARGIN);
    for (const balloon of this.balloons) {
      balloon.y = Math.min(balloon.y, this.entryY());
    }
  }

  update(elapsedSeconds: number): void {
    if (this.phase !== 'playing' || !(elapsedSeconds > 0)) return;
    const seconds = Math.min(elapsedSeconds, MAX_STEP_SECONDS);
    this.popBalloonsInPath(seconds);
    this.moveArrows(seconds);
    for (const balloon of this.balloons) this.moveBalloon(balloon, seconds);
    this.checkEnd();
  }

  private canUseBow(): boolean {
    return this.phase === 'playing' && this.hasIntactBalloon();
  }

  private hasIntactBalloon(): boolean {
    return this.balloons.some(({ status }) => status === 'rising' || status === 'hidden');
  }

  /** Y at which a balloon is just out of sight below the play area. */
  private entryY(): number {
    return this.height + BALLOON_RADIUS_Y;
  }

  private popBalloonsInPath(seconds: number): void {
    for (const arrow of this.flyingArrows) {
      for (const balloon of this.balloons) {
        if (balloon.status !== 'rising') continue;
        // Movement of the arrow as seen from the rising balloon.
        const hit = pathHitsEllipse(
          arrow.x - balloon.x,
          arrow.y - balloon.y,
          ARROW_SPEED * seconds,
          BALLOON_RISE_SPEED * seconds,
          BALLOON_RADIUS_X,
          BALLOON_RADIUS_Y,
        );
        if (!hit) continue;
        balloon.status = 'falling';
        this.score = addPoints(this.score, RED_BALLOON_POINTS);
      }
    }
  }

  private moveArrows(seconds: number): void {
    for (const arrow of this.flyingArrows) arrow.x += ARROW_SPEED * seconds;
    this.flyingArrows = this.flyingArrows.filter(({ x }) => x - ARROW_LENGTH < WORLD_WIDTH);
  }

  private moveBalloon(balloon: Balloon, seconds: number): void {
    switch (balloon.status) {
      case 'rising':
        balloon.y -= BALLOON_RISE_SPEED * seconds;
        if (balloon.y + BALLOON_RADIUS_Y + BALLOON_TAIL <= 0) {
          balloon.status = 'hidden';
          balloon.hiddenSeconds = BALLOON_HIDDEN_SECONDS;
        }
        break;
      case 'hidden':
        balloon.hiddenSeconds -= seconds;
        if (balloon.hiddenSeconds <= 0) {
          balloon.status = 'rising';
          balloon.y = this.entryY();
        }
        break;
      case 'falling':
        balloon.y += BALLOON_FALL_SPEED * seconds;
        if (balloon.y >= this.entryY()) balloon.status = 'gone';
        break;
      case 'gone':
        break;
    }
  }

  private checkEnd(): void {
    if (this.balloons.every(({ status }) => status === 'gone')) {
      this.phase = 'won';
      this.bonus = this.arrowsLeft * REMAINING_ARROW_POINTS;
      this.score = addPoints(this.score, this.bonus);
    } else if (this.arrowsLeft === 0 && this.flyingArrows.length === 0 && this.hasIntactBalloon()) {
      this.phase = 'lost';
    }
  }
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
