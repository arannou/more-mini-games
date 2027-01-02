import { describe, expect, it } from 'vitest';
import {
  ANGLE_LIMITS,
  BARREL_LENGTH,
  CANNON_RADIUS,
  GRAVITY,
  MAX_GROUND,
  MIN_GROUND,
  Match,
  SHELL_RADIUS,
  SPEED_PER_VELOCITY,
  VELOCITY_LIMITS,
  WORLD_WIDTH,
  cannonCenter,
  generateTerrain,
  muzzle,
  opponentOf,
  type Player,
  type Point,
  type Random,
  type Setting,
} from './rules';

const FRAME = 1 / 60;
const PLAYERS = ['red', 'green'] as const;

/** Repeatable random numbers (mulberry32). */
function seeded(seed: number): Random {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function newMatch(first: Player = 'red', seed = 1): Match {
  return new Match(first, seeded(seed));
}

/** Presses plus or minus until the active cannon shows this value. */
function set(match: Match, setting: Setting, target: number): void {
  for (const step of [10, 1, 0.1] as const) {
    const gap = (): number => target - match.cannons[match.active][setting];
    while (Math.abs(gap()) > step - 0.01) match.adjust(setting, gap() > 0 ? 1 : -1, step);
  }
}

function run(match: Match, until: () => boolean, frame = FRAME): Point[] {
  const path: Point[] = [];
  for (let frames = 0; !until(); frames += 1) {
    if (frames > 5000) throw new Error('The match is stuck.');
    match.update(frame);
    if (match.shell) path.push({ x: match.shell.x, y: match.shell.y });
  }
  return path;
}

function shoot(match: Match, angle: number, velocity: number, frame = FRAME): Point[] {
  set(match, 'angle', angle);
  set(match, 'velocity', velocity);
  match.fire();
  return run(match, () => match.phase !== 'flying', frame);
}

function finishTurn(match: Match): void {
  run(match, () => match.phase !== 'landed');
}

/** Velocity that reaches the middle of the other cannon at this angle, whatever is in the way. */
function velocityToHit(match: Match, angle: number): number {
  const cannon = { ...match.cannons[match.active], angle };
  const from = muzzle(cannon);
  const to = cannonCenter(match.cannons[opponentOf(match.active)]);
  const radians = (angle * Math.PI) / 180;
  const distance = Math.abs(to.x - from.x);
  const drop = distance * Math.tan(radians) - (to.y - from.y);
  return Math.sqrt((GRAVITY * distance ** 2) / (2 * Math.cos(radians) ** 2 * drop)) / SPEED_PER_VELOCITY;
}

describe('terrain', () => {
  it('has hills and valleys within its limits, with level ground under each cannon', () => {
    for (let seed = 0; seed < 200; seed += 1) {
      const match = newMatch('red', seed);
      const { heights } = match.terrain;
      expect(Math.min(...heights)).toBeGreaterThanOrEqual(MIN_GROUND);
      expect(Math.max(...heights)).toBeLessThanOrEqual(MAX_GROUND);
      expect(Math.max(...heights) - Math.min(...heights)).toBeGreaterThan(50);
      for (const { x, ground } of Object.values(match.cannons)) {
        for (const offset of [-BARREL_LENGTH, 0, BARREL_LENGTH]) {
          expect(match.terrain.heightAt(x + offset)).toBe(ground);
        }
      }
    }
  });

  it('differs from one match to the next', () => {
    const random = seeded(1);
    expect(generateTerrain(random).heights).not.toEqual(generateTerrain(random).heights);
  });

  it.each(PLAYERS)('always lets %s hit the other cannon', (player) => {
    for (let seed = 0; seed < 300; seed += 1) {
      const canHit = [45, 55, 65, 75].some((angle) => {
        const match = newMatch(player, seed);
        const velocity = velocityToHit(match, angle);
        if (velocity > VELOCITY_LIMITS.max) return false;
        shoot(match, angle, velocity);
        return match.destroyed === opponentOf(player);
      });
      expect(canHit, `terrain ${seed}`).toBe(true);
    }
  });
});

describe('aiming', () => {
  it('starts with red on the left and green on the right, and the chosen player first', () => {
    const match = newMatch('green');
    expect(match.active).toBe('green');
    expect(match.cannons.red.x).toBeLessThan(WORLD_WIDTH / 4);
    expect(match.cannons.green.x).toBeGreaterThan((WORLD_WIDTH * 3) / 4);
  });

  it('changes only the chosen setting of the active cannon, by the step', () => {
    const match = newMatch();
    const before = { ...match.cannons.red };
    match.adjust('angle', 1, 0.1);
    match.adjust('angle', 1, 0.1);
    match.adjust('angle', 1, 0.1);
    expect(match.cannons.red).toEqual({ ...before, angle: 45.3 });
    match.adjust('velocity', -1, 10);
    match.adjust('velocity', 1, 1);
    expect(match.cannons.red).toEqual({ ...before, angle: 45.3, velocity: before.velocity - 9 });
    expect(match.cannons.green).toMatchObject({ angle: before.angle, velocity: before.velocity });
  });

  it.each([
    ['angle', ANGLE_LIMITS],
    ['velocity', VELOCITY_LIMITS],
  ] as const)('keeps the %s within its limits', (setting, { min, max }) => {
    const match = newMatch();
    for (let press = 0; press < 50; press += 1) match.adjust(setting, 1, 10);
    expect(match.cannons.red[setting]).toBe(max);
    for (let press = 0; press < 50; press += 1) match.adjust(setting, -1, 10);
    expect(match.cannons.red[setting]).toBe(min);
  });
});

describe('a shot', () => {
  it('starts outside its own cannon', () => {
    expect(BARREL_LENGTH).toBeGreaterThan(CANNON_RADIUS + SHELL_RADIUS);
  });

  it('rises and falls along a curve bent by gravity', () => {
    const match = newMatch();
    const start = muzzle(match.cannons.red);
    match.fire();
    for (let frame = 0; frame < 30; frame += 1) match.update(FRAME);
    const speed = (match.cannons.red.velocity * SPEED_PER_VELOCITY) / Math.SQRT2;
    expect(match.shell?.x).toBeCloseTo(start.x + speed * 0.5, 0);
    expect(match.shell?.y).toBeCloseTo(start.y + speed * 0.5 - (GRAVITY * 0.5 ** 2) / 2, 0);
  });

  it('leaves faster with more velocity', () => {
    const travelled = [100, 200].map((velocity) => {
      const match = newMatch();
      const start = muzzle(match.cannons.red);
      const [first] = shoot(match, 45, velocity);
      return Math.hypot((first?.x ?? 0) - start.x, (first?.y ?? 0) - start.y);
    });
    expect(travelled[1]).toBeGreaterThan((travelled[0] ?? 0) * 1.8);
  });

  it('ends at the same place whatever the frame rate', () => {
    const ends = [1 / 30, 1 / 60, 1 / 144].map((frame) => {
      const match = newMatch();
      shoot(match, 50, 120, frame);
      return match.explosion;
    });
    expect(ends[0]).toBeDefined();
    expect(ends[1]?.x).toBe(ends[0]?.x);
    expect(ends[2]?.x).toBe(ends[0]?.x);
  });

  it('cannot be aimed or fired again until the turn ends', () => {
    const match = newMatch();
    match.fire();
    match.update(FRAME);
    const shell = { ...match.shell };
    match.fire();
    match.adjust('angle', 1, 10);
    expect(match.shell).toMatchObject(shell);
    expect(match.cannons.red.angle).toBe(45);
    run(match, () => match.phase === 'landed');
    match.fire();
    expect(match.phase).toBe('landed');
  });

  it('explodes on the terrain without harming a cannon, then passes the turn', () => {
    const match = newMatch();
    shoot(match, 45, 100);
    const { explosion } = match;
    expect(explosion).toBeDefined();
    expect(explosion?.y).toBeCloseTo(match.terrain.heightAt(explosion?.x ?? 0), -1);
    expect(match.destroyed).toBeUndefined();
    finishTurn(match);
    expect(match.phase).toBe('aiming');
    expect(match.active).toBe('green');
    expect(match.explosion).toBeUndefined();
  });

  it.each(PLAYERS)('of %s that leaves the play area by the side is a miss', (player) => {
    const match = newMatch(player);
    shoot(match, 45, VELOCITY_LIMITS.max);
    expect(match.explosion).toBeUndefined();
    expect(match.destroyed).toBeUndefined();
    finishTurn(match);
    expect(match.active).toBe(opponentOf(player));
  });

  it('keeps the settings of each player for their next turn', () => {
    const match = newMatch();
    shoot(match, 52.5, 110);
    finishTurn(match);
    shoot(match, 30, 70.3);
    finishTurn(match);
    expect(match.active).toBe('red');
    expect(match.cannons.red).toMatchObject({ angle: 52.5, velocity: 110 });
    expect(match.cannons.green).toMatchObject({ angle: 30, velocity: 70.3 });
  });
});

describe('the end of a match', () => {
  it.each(PLAYERS)('comes when %s hits the other cannon', (player) => {
    const match = newMatch(player);
    shoot(match, 75, velocityToHit(match, 75));
    expect(match.destroyed).toBe(opponentOf(player));
    expect(match.phase).toBe('landed');
    finishTurn(match);
    expect(match.phase).toBe('over');
    match.fire();
    expect(match.phase).toBe('over');
  });

  it.each(PLAYERS)('comes when %s hits their own cannon', (player) => {
    const match = newMatch(player);
    shoot(match, 90, 100);
    expect(match.destroyed).toBe(player);
    finishTurn(match);
    expect(match.phase).toBe('over');
  });
});
