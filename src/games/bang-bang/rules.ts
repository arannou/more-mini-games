/**
 * Rules of a Bang! Bang! match. No rendering, no browser API.
 *
 * Distances are in world units. X goes from 0 to WORLD_WIDTH, and Y grows upwards from
 * the bottom of the ground, so nothing here depends on the shape of the screen.
 */

export const WORLD_WIDTH = 960;
/** Distance between two heights of the terrain. */
export const TERRAIN_STEP = 4;
export const MIN_GROUND = 30;
/** Low enough to leave some sky above the hills on the widest screens. */
export const MAX_GROUND = 200;

/** Distance from each cannon to its side of the play area. */
const CANNON_MARGIN = 60;
/** Flat ground on each side of a cannon. Longer than its barrel. */
const PAD_HALF_WIDTH = 45;
const MIN_PAD_GROUND = 50;
const MAX_PAD_GROUND = 130;

/** Height above the ground of the point the barrel turns around, also the middle of the cannon. */
export const CANNON_HEIGHT = 16;
/** A shell that comes this close to the middle of a cannon touches it. */
export const CANNON_RADIUS = 20;
export const SHELL_RADIUS = 4;
/** Longer than the two radii together, so that a shell never starts inside its own cannon. */
export const BARREL_LENGTH = 31;

/** World units per second for each unit of velocity the player sees. */
export const SPEED_PER_VELOCITY = 2.5;
/** World units per second squared. At 45 degrees, a velocity of 168 crosses flat ground. */
export const GRAVITY = 210;

/** From horizontal, in degrees, always towards the opponent. */
export const ANGLE_LIMITS = { min: 0, max: 90 } as const;
export const VELOCITY_LIMITS = { min: 50, max: 300 } as const;
const START_ANGLE = 45;
/** Always falls short, so that the first shot does not win by chance. */
const START_VELOCITY = 100;

/** Time to see where a shot ended before the turn passes, or the match ends. */
export const MISS_SECONDS = 1;
export const HIT_SECONDS = 1.8;

/** A longer frame, such as after a stall, only advances the game by this much. */
export const MAX_STEP_SECONDS = 0.1;
/** Flights are computed in equal steps, so the same shot always ends at the same place. */
const FLIGHT_STEP_SECONDS = 1 / 480;

export type Player = 'red' | 'green';
export type Setting = 'angle' | 'velocity';
export const STEPS = [0.1, 1, 10] as const;
export type Step = (typeof STEPS)[number];
/** A source of numbers from 0 (included) to 1 (excluded), such as Math.random. */
export type Random = () => number;

export interface Point {
  readonly x: number;
  readonly y: number;
}

export interface CannonView {
  readonly x: number;
  /** Height of the ground it stands on. */
  readonly ground: number;
  /** 1 when it shoots to the right, -1 to the left. */
  readonly facing: 1 | -1;
  readonly angle: number;
  readonly velocity: number;
}

export interface Explosion extends Point {
  /** Seconds since it started. */
  readonly age: number;
}

/** What the rest of the game may read of a match. */
export interface MatchView {
  /** `landed` is the moment between the end of a shot and the next turn or the result. */
  readonly phase: 'aiming' | 'flying' | 'landed' | 'over';
  /** Whose turn it is, until the turn passes. */
  readonly active: Player;
  readonly terrain: Terrain;
  readonly cannons: Readonly<Record<Player, CannonView>>;
  readonly shell: Point | undefined;
  /** Missing when the shell left the play area. */
  readonly explosion: Explosion | undefined;
  /** The player whose cannon was hit. */
  readonly destroyed: Player | undefined;
}

export function opponentOf(player: Player): Player {
  return player === 'red' ? 'green' : 'red';
}

/** The relief, as a height every TERRAIN_STEP units. */
export class Terrain {
  constructor(readonly heights: readonly number[]) {}

  heightAt(x: number): number {
    const position = Math.min(Math.max(x / TERRAIN_STEP, 0), this.heights.length - 1);
    const index = Math.floor(position);
    const left = this.heights[index] ?? 0;
    const right = this.heights[index + 1] ?? left;
    return left + (right - left) * (position - index);
  }
}

/**
 * Hills and valleys in turn between two flat ends. Even the highest hill right beside a
 * cannon can be passed with a steep shot.
 */
export function generateTerrain(random: Random): Terrain {
  const between = (min: number, max: number): number => min + random() * (max - min);
  const start = CANNON_MARGIN + PAD_HALF_WIDTH;
  const end = WORLD_WIDTH - start;

  const points: Point[] = [{ x: start, y: between(MIN_PAD_GROUND, MAX_PAD_GROUND) }];
  const count = 4 + Math.floor(random() * 3);
  const spacing = (end - start) / (count + 1);
  let isHill = random() < 0.5;
  for (let index = 1; index <= count; index += 1) {
    points.push({
      x: start + spacing * (index + between(-0.15, 0.15)),
      y: isHill ? between(140, MAX_GROUND) : between(MIN_GROUND, 90),
    });
    isHill = !isHill;
  }
  points.push({ x: end, y: between(MIN_PAD_GROUND, MAX_PAD_GROUND) });

  const heights = Array.from({ length: WORLD_WIDTH / TERRAIN_STEP + 1 }, (_, index) =>
    smoothHeight(points, index * TERRAIN_STEP),
  );
  return new Terrain(heights);
}

/** Joins the points with smooth slopes, and stays level before the first and after the last. */
function smoothHeight(points: readonly Point[], x: number): number {
  let previous: Point | undefined;
  for (const point of points) {
    if (x <= point.x) {
      if (!previous) return point.y;
      const progress = (x - previous.x) / (point.x - previous.x);
      return previous.y + ((point.y - previous.y) * (1 - Math.cos(progress * Math.PI))) / 2;
    }
    previous = point;
  }
  return previous?.y ?? 0;
}

/** Middle of a cannon, which its barrel turns around. */
export function cannonCenter({ x, ground }: CannonView): Point {
  return { x, y: ground + CANNON_HEIGHT };
}

/** End of the barrel, where shells start. */
export function muzzle(cannon: CannonView): Point {
  const center = cannonCenter(cannon);
  const radians = (cannon.angle * Math.PI) / 180;
  return {
    x: center.x + cannon.facing * BARREL_LENGTH * Math.cos(radians),
    y: center.y + BARREL_LENGTH * Math.sin(radians),
  };
}

type Mutable<T> = { -readonly [K in keyof T]: T[K] };

interface Flight extends Mutable<Point> {
  readonly speedX: number;
  speedY: number;
  /** Time still to be computed, shorter than a step. */
  pending: number;
}

/** One match, from a new terrain to the destruction of a cannon. */
export class Match implements MatchView {
  phase: MatchView['phase'] = 'aiming';
  active: Player;
  readonly terrain: Terrain;
  readonly cannons: Readonly<Record<Player, Mutable<CannonView>>>;
  explosion: Mutable<Explosion> | undefined;
  destroyed: Player | undefined;
  private flight: Flight | undefined;
  private landedSeconds = 0;

  constructor(firstPlayer: Player = 'red', random: Random = Math.random) {
    this.active = firstPlayer;
    this.terrain = generateTerrain(random);
    this.cannons = {
      red: this.placeCannon(CANNON_MARGIN, 1),
      green: this.placeCannon(WORLD_WIDTH - CANNON_MARGIN, -1),
    };
  }

  get shell(): Point | undefined {
    return this.flight;
  }

  /** Changes a setting of the active cannon by one step, within its limits. */
  adjust(setting: Setting, direction: 1 | -1, step: Step): void {
    if (this.phase !== 'aiming') return;
    const { min, max } = setting === 'angle' ? ANGLE_LIMITS : VELOCITY_LIMITS;
    const cannon = this.cannons[this.active];
    // Rounded, because steps of 0.1 would add up to values such as 45.300000000000004.
    const value = Math.round((cannon[setting] + direction * step) * 10) / 10;
    cannon[setting] = Math.min(Math.max(value, min), max);
  }

  fire(): void {
    if (this.phase !== 'aiming') return;
    const cannon = this.cannons[this.active];
    const radians = (cannon.angle * Math.PI) / 180;
    const speed = cannon.velocity * SPEED_PER_VELOCITY;
    this.flight = {
      ...muzzle(cannon),
      speedX: cannon.facing * speed * Math.cos(radians),
      speedY: speed * Math.sin(radians),
      pending: 0,
    };
    this.phase = 'flying';
  }

  update(seconds: number): void {
    const step = Math.min(seconds, MAX_STEP_SECONDS);
    if (this.phase === 'flying') this.fly(step);
    else if (this.phase === 'landed') this.settle(step);
  }

  private placeCannon(x: number, facing: 1 | -1): CannonView {
    return { x, ground: this.terrain.heightAt(x), facing, angle: START_ANGLE, velocity: START_VELOCITY };
  }

  private fly(seconds: number): void {
    const { flight } = this;
    if (!flight) return;
    flight.pending += seconds;
    while (flight.pending >= FLIGHT_STEP_SECONDS) {
      flight.pending -= FLIGHT_STEP_SECONDS;
      flight.x += flight.speedX * FLIGHT_STEP_SECONDS;
      flight.y += flight.speedY * FLIGHT_STEP_SECONDS - (GRAVITY * FLIGHT_STEP_SECONDS ** 2) / 2;
      flight.speedY -= GRAVITY * FLIGHT_STEP_SECONDS;

      const hit = this.cannonTouchedBy(flight);
      const isOutside = flight.x < 0 || flight.x > WORLD_WIDTH;
      if (hit || isOutside || flight.y <= this.terrain.heightAt(flight.x)) {
        this.destroyed = hit;
        this.explosion = isOutside ? undefined : { x: flight.x, y: flight.y, age: 0 };
        this.flight = undefined;
        this.landedSeconds = 0;
        this.phase = 'landed';
        return;
      }
    }
  }

  private cannonTouchedBy({ x, y }: Point): Player | undefined {
    return (['red', 'green'] as const).find((player) => {
      const center = cannonCenter(this.cannons[player]);
      return Math.hypot(x - center.x, y - center.y) <= CANNON_RADIUS + SHELL_RADIUS;
    });
  }

  private settle(seconds: number): void {
    this.landedSeconds += seconds;
    if (this.explosion) this.explosion.age = this.landedSeconds;
    if (this.landedSeconds < (this.destroyed ? HIT_SECONDS : MISS_SECONDS)) return;
    if (this.destroyed) {
      this.phase = 'over';
      return;
    }
    this.explosion = undefined;
    this.active = opponentOf(this.active);
    this.phase = 'aiming';
  }
}
