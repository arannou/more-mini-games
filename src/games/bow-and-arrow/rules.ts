/**
 * Rules of Bow and Arrow. No rendering, no browser API.
 *
 * Distances are in world units: the play area is always WORLD_WIDTH wide, and
 * its height depends on the shape of the screen. Y grows downwards.
 */

export const WORLD_WIDTH = 960;
export const MIN_WORLD_HEIGHT = 340;
export const MAX_WORLD_HEIGHT = 1200;

/** Arrows in the bag at the start of every level. */
export const ARROW_COUNT = 15;

export const BALLOON_RADIUS_X = 21;
export const BALLOON_RADIUS_Y = 26;
/** Length of the knot and string hanging below a balloon. */
export const BALLOON_TAIL = 30;
/** Speed of every red balloon. Each yellow one has its own. */
export const BALLOON_RISE_SPEED = 45;
export const BALLOON_FALL_SPEED = 190;
export const BALLOON_HIDDEN_SECONDS = 2;
const FIRST_BALLOON_X = 200;

/** Radius of a bubble, and of the space its butterfly takes. */
export const BUBBLE_RADIUS = 23;
/** Speed of every bubble, up or down. */
export const BUBBLE_SPEED = 80;
/** Speed of a free butterfly, both upwards and to the right. */
export const BUTTERFLY_SPEED = 170;

/** Y of the highest balloons at the start of a level. */
const FIRST_ROW_Y = 60;

/** X of the arrow tip when it leaves the bow. */
export const ARROW_START_X = 150;
export const ARROW_LENGTH = 70;
export const ARROW_SPEED = 620;

/** Closest the archer's bow hand gets to the top or bottom edge. */
export const ARCHER_MARGIN = 62;

export const RED_BALLOON_POINTS = 5;
export const YELLOW_BALLOON_POINTS = -30;
export const BUBBLE_POINTS = 30;
export const REMAINING_ARROW_POINTS = 10;

/** A longer frame, such as after a stall, only advances the game by this much. */
export const MAX_STEP_SECONDS = 0.1;

/** Red balloons are the targets. Yellow ones must be avoided. */
export type BalloonColor = 'red' | 'yellow';

interface BalloonStart {
  readonly color: BalloonColor;
  /** Starting height: 0 is the top row, 1 is the lowest place where the whole balloon is visible. */
  readonly depth: number;
  readonly speed: number;
}

interface LevelDefinition {
  readonly name: string;
  /** Distance between two columns. Wider than a balloon or bubble, so that none ever overlap. */
  readonly spacing: number;
  /** One balloon per column, from left to right. */
  readonly balloons: readonly BalloonStart[];
  /** Bubbles with a butterfly inside, one per column, each starting at a random height. */
  readonly bubbleCount?: number;
}

const red = (depth: number): BalloonStart => ({ color: 'red', depth, speed: BALLOON_RISE_SPEED });
const yellow = (depth: number, speed: number): BalloonStart => ({ color: 'yellow', depth, speed });

const LEVELS: readonly LevelDefinition[] = [
  {
    name: 'Target practice',
    spacing: 52,
    balloons: Array.from({ length: 15 }, () => red(0)),
  },
  {
    name: 'More target practice',
    spacing: 60,
    balloons: [
      red(0.5),
      red(0.08),
      yellow(0.75, 32),
      red(0.33),
      red(0.92),
      red(0.17),
      yellow(0.58, 60),
      red(1),
      red(0.42),
      red(0),
      yellow(0.25, 75),
      red(0.83),
      red(0.67),
    ],
  },
  {
    name: 'Bouncing bubbles',
    spacing: 52,
    balloons: [],
    bubbleCount: 15,
  },
];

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
  readonly color: BalloonColor;
  /** Speed at which it rises. */
  readonly speed: number;
  readonly x: number;
  y: number;
  status: BalloonStatus;
  hiddenSeconds: number;
}

export type BubbleStatus =
  /** Intact, going up and down. */
  | 'bouncing'
  /** Popped, with its butterfly flying away. */
  | 'freed'
  /** Popped, with its butterfly out of sight. */
  | 'gone';

/** A bubble, then the butterfly that was inside it. */
export interface Bubble {
  x: number;
  y: number;
  /** 1 when going down, -1 when going up. */
  direction: 1 | -1;
  status: BubbleStatus;
}

export interface FlyingArrow {
  /** X of the tip. */
  x: number;
  readonly y: number;
}

export type BowState = 'empty' | 'loaded' | 'drawn';
export type LevelPhase = 'playing' | 'won' | 'lost';

export interface LevelView {
  /** Starts at 1. */
  readonly number: number;
  readonly name: string;
  readonly isLast: boolean;
  readonly height: number;
  readonly phase: LevelPhase;
  /** Total for the game being played, including the levels before this one. */
  readonly score: number;
  /** Score when this level started. */
  readonly startScore: number;
  /** Part of the score that came from unused arrows. */
  readonly bonus: number;
  /** Arrows not fired yet, including the one on the bow. */
  readonly arrowsLeft: number;
  readonly bow: BowState;
  readonly archerY: number;
  readonly balloons: readonly Readonly<Balloon>[];
  readonly bubbles: readonly Readonly<Bubble>[];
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
  readonly name: string;
  readonly isLast: boolean;
  height: number;
  phase: LevelPhase = 'playing';
  score: number;
  bonus = 0;
  arrowsLeft = ARROW_COUNT;
  bow: BowState = 'empty';
  archerY: number;
  readonly balloons: Balloon[];
  readonly bubbles: Bubble[];
  flyingArrows: FlyingArrow[] = [];

  /** @param random Gives numbers from 0 to 1, like Math.random. */
  constructor(
    height: number,
    readonly number = 1,
    readonly startScore = 0,
    random: () => number = Math.random,
  ) {
    const definition = LEVELS[number - 1];
    if (!definition) throw new RangeError(`There is no level ${number}`);
    this.name = definition.name;
    this.isLast = number === LEVELS.length;
    this.score = startScore;
    this.height = clampWorldHeight(height);
    this.archerY = this.height / 2;
    const lowestY = this.height - BALLOON_RADIUS_Y - BALLOON_TAIL;
    this.balloons = definition.balloons.map(({ color, depth, speed }, index) => ({
      color,
      speed,
      x: FIRST_BALLOON_X + index * definition.spacing,
      y: FIRST_ROW_Y + depth * (lowestY - FIRST_ROW_Y),
      status: 'rising',
      hiddenSeconds: 0,
    }));
    this.bubbles = Array.from({ length: definition.bubbleCount ?? 0 }, (_, index) => ({
      x: FIRST_BALLOON_X + index * definition.spacing,
      y: BUBBLE_RADIUS + random() * (this.height - 2 * BUBBLE_RADIUS),
      direction: -1,
      status: 'bouncing',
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
    const oldHeight = this.height;
    this.height = clampWorldHeight(height);
    this.archerY = clamp(this.archerY, ARCHER_MARGIN, this.height - ARCHER_MARGIN);
    for (const balloon of this.balloons) {
      balloon.y = Math.min(balloon.y, this.entryY());
    }
    // Bubbles keep their place relative to both edges, so that they stay spread out.
    const scale = (this.height - 2 * BUBBLE_RADIUS) / (oldHeight - 2 * BUBBLE_RADIUS);
    for (const bubble of this.bubbles) {
      bubble.y = BUBBLE_RADIUS + (bubble.y - BUBBLE_RADIUS) * scale;
    }
  }

  update(elapsedSeconds: number): void {
    if (this.phase !== 'playing' || !(elapsedSeconds > 0)) return;
    const seconds = Math.min(elapsedSeconds, MAX_STEP_SECONDS);
    this.popBalloonsInPath(seconds);
    this.popBubblesInPath(seconds);
    this.moveArrows(seconds);
    for (const balloon of this.balloons) this.moveBalloon(balloon, seconds);
    for (const bubble of this.bubbles) this.moveBubble(bubble, seconds);
    this.checkEnd();
  }

  private canUseBow(): boolean {
    return this.phase === 'playing' && this.hasIntactTarget();
  }

  private hasIntactTarget(): boolean {
    return (
      this.balloons.some(({ color, status }) => color === 'red' && (status === 'rising' || status === 'hidden')) ||
      this.bubbles.some(({ status }) => status === 'bouncing')
    );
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
          balloon.speed * seconds,
          BALLOON_RADIUS_X,
          BALLOON_RADIUS_Y,
        );
        if (!hit) continue;
        balloon.status = 'falling';
        this.score = addPoints(this.score, balloon.color === 'red' ? RED_BALLOON_POINTS : YELLOW_BALLOON_POINTS);
      }
    }
  }

  private popBubblesInPath(seconds: number): void {
    for (const arrow of this.flyingArrows) {
      for (const bubble of this.bubbles) {
        if (bubble.status !== 'bouncing') continue;
        // Ignoring a bounce during the step is safe: the archer cannot aim that close to an edge.
        const hit = pathHitsEllipse(
          arrow.x - bubble.x,
          arrow.y - bubble.y,
          ARROW_SPEED * seconds,
          -bubble.direction * BUBBLE_SPEED * seconds,
          BUBBLE_RADIUS,
          BUBBLE_RADIUS,
        );
        if (!hit) continue;
        bubble.status = 'freed';
        this.score = addPoints(this.score, BUBBLE_POINTS);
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
        balloon.y -= balloon.speed * seconds;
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

  private moveBubble(bubble: Bubble, seconds: number): void {
    if (bubble.status === 'bouncing') {
      const lowestY = this.height - BUBBLE_RADIUS;
      bubble.y += bubble.direction * BUBBLE_SPEED * seconds;
      // What is left of the step after touching an edge is travelled the other way.
      if (bubble.y < BUBBLE_RADIUS) {
        bubble.y = 2 * BUBBLE_RADIUS - bubble.y;
        bubble.direction = 1;
      } else if (bubble.y > lowestY) {
        bubble.y = 2 * lowestY - bubble.y;
        bubble.direction = -1;
      }
    } else if (bubble.status === 'freed') {
      bubble.x += BUTTERFLY_SPEED * seconds;
      bubble.y -= BUTTERFLY_SPEED * seconds;
      if (bubble.x - BUBBLE_RADIUS >= WORLD_WIDTH || bubble.y + BUBBLE_RADIUS <= 0) bubble.status = 'gone';
    }
  }

  private checkEnd(): void {
    if (this.hasIntactTarget()) {
      if (this.arrowsLeft === 0 && this.flyingArrows.length === 0) this.phase = 'lost';
    } else if (
      !this.balloons.some(({ status }) => status === 'falling') &&
      !this.bubbles.some(({ status }) => status === 'freed')
    ) {
      this.phase = 'won';
      this.bonus = this.arrowsLeft * REMAINING_ARROW_POINTS;
      this.score = addPoints(this.score, this.bonus);
    }
  }
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
