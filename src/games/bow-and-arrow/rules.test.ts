import { describe, expect, it } from 'vitest';
import {
  ARCHER_MARGIN,
  ARROW_COUNT,
  ARROW_LENGTH,
  ARROW_SPEED,
  ARROW_START_X,
  BALLOON_FALL_SPEED,
  BALLOON_HIDDEN_SECONDS,
  BALLOON_RADIUS_X,
  BALLOON_RADIUS_Y,
  BALLOON_RISE_SPEED,
  BALLOON_TAIL,
  BUBBLE_RADIUS,
  BUBBLE_SPEED,
  BUTTERFLY_SPEED,
  Level,
  MAX_STEP_SECONDS,
  MAX_WORLD_HEIGHT,
  MIN_WORLD_HEIGHT,
  WORLD_WIDTH,
  addPoints,
  pathHitsEllipse,
  type Balloon,
  type BalloonColor,
} from './rules';

const HEIGHT = 540;
const FRAME = 1 / 60;

function run(level: Level, seconds: number, step = FRAME): void {
  for (let elapsed = 0; elapsed < seconds; elapsed += step) level.update(step);
}

function runUntil(level: Level, condition: () => boolean, limitSeconds = 60): void {
  for (let elapsed = 0; elapsed < limitSeconds; elapsed += FRAME) {
    if (condition()) return;
    level.update(FRAME);
  }
  throw new Error('Condition not reached');
}

function fire(level: Level): void {
  expect(level.load()).toBe(true);
  expect(level.draw()).toBe(true);
  expect(level.release()).toBe(true);
}

/** Puts every intact balloon on one height. */
function placeRow(level: Level, y: number): void {
  for (const balloon of level.balloons) balloon.y = y;
}

/** Fires where no balloon can be hit, and waits for the arrow to leave. */
function waste(level: Level): void {
  placeRow(level, level.height);
  level.archerY = ARCHER_MARGIN;
  fire(level);
  runUntil(level, () => level.flyingArrows.length === 0);
}

function popAll(level: Level, exceptIndex = -1): void {
  level.balloons.forEach((balloon, index) => {
    if (index !== exceptIndex) balloon.status = 'falling';
  });
}

describe('level start', () => {
  it('has 15 balloons in one visible row near the top, without overlap', () => {
    const { balloons } = new Level(HEIGHT);
    expect(balloons).toHaveLength(15);
    expect(new Set(balloons.map(({ y }) => y)).size).toBe(1);
    expect(balloons[0]!.y - BALLOON_RADIUS_Y).toBeGreaterThan(0);
    expect(balloons[0]!.y).toBeLessThan(HEIGHT / 4);
    for (let i = 1; i < balloons.length; i += 1) {
      expect(balloons[i]!.x - balloons[i - 1]!.x).toBeGreaterThan(2 * BALLOON_RADIUS_X);
    }
    expect(balloons[0]!.x - BALLOON_RADIUS_X).toBeGreaterThan(ARROW_START_X);
    expect(balloons.at(-1)!.x + BALLOON_RADIUS_X).toBeLessThan(WORLD_WIDTH);
  });

  it('has 15 arrows, an empty bow and no points', () => {
    expect(new Level(HEIGHT)).toMatchObject({ arrowsLeft: 15, bow: 'empty', score: 0, phase: 'playing' });
  });
});

describe('balloons', () => {
  it('rise together at a constant speed', () => {
    const level = new Level(HEIGHT);
    const before = level.balloons[0]!.y;
    run(level, 1);
    const ys = level.balloons.map(({ y }) => y);
    expect(new Set(ys).size).toBe(1);
    expect(before - ys[0]!).toBeCloseTo(BALLOON_RISE_SPEED, 0);
  });

  it('hide for 2 seconds once fully off the top, then return from the bottom on the same X', () => {
    const level = new Level(HEIGHT);
    const balloon = level.balloons[4]!;
    const { x } = balloon;
    runUntil(level, () => balloon.status === 'hidden');
    expect(balloon.y + BALLOON_RADIUS_Y + BALLOON_TAIL).toBeLessThanOrEqual(0);

    run(level, BALLOON_HIDDEN_SECONDS - 0.1);
    expect(balloon.status).toBe('hidden');
    run(level, 0.2);
    expect(balloon.status).toBe('rising');
    expect(balloon.x).toBe(x);
    expect(balloon.y).toBeGreaterThan(HEIGHT);
    expect(balloon.y).toBeLessThanOrEqual(HEIGHT + BALLOON_RADIUS_Y);
  });

  it('fall slowly once popped, and never come back', () => {
    const level = new Level(HEIGHT);
    const balloon = level.balloons[0]!;
    balloon.status = 'falling';
    const before = balloon.y;
    run(level, 1);
    expect(balloon.y - before).toBeGreaterThan(BALLOON_FALL_SPEED * 0.9);
    run(level, 30);
    expect(balloon.status).toBe('gone');
  });
});

describe('bow', () => {
  it('does nothing when drawn or released without an arrow', () => {
    const level = new Level(HEIGHT);
    expect(level.draw()).toBe(false);
    expect(level.release()).toBe(false);
    expect(level).toMatchObject({ bow: 'empty', arrowsLeft: ARROW_COUNT, flyingArrows: [] });
  });

  it('uses up an arrow when fired, not when loaded', () => {
    const level = new Level(HEIGHT);
    level.load();
    expect(level.load()).toBe(false);
    expect(level.arrowsLeft).toBe(15);
    level.draw();
    expect(level.arrowsLeft).toBe(15);
    level.release();
    expect(level.arrowsLeft).toBe(14);
  });

  it('must be reloaded after each shot, and can be while an arrow is flying', () => {
    const level = new Level(HEIGHT);
    fire(level);
    expect(level.draw()).toBe(false);
    run(level, 0.2);
    fire(level);
    expect(level.flyingArrows).toHaveLength(2);
  });

  it('keeps the arrow when a draw is cancelled', () => {
    const level = new Level(HEIGHT);
    level.load();
    level.draw();
    level.cancelDraw();
    expect(level.release()).toBe(false);
    expect(level).toMatchObject({ bow: 'loaded', arrowsLeft: 15 });
  });

  it('fires from the height reached while drawn', () => {
    const level = new Level(HEIGHT);
    level.load();
    level.draw();
    level.moveArcher(50);
    level.release();
    expect(level.flyingArrows[0]).toEqual({ x: ARROW_START_X, y: HEIGHT / 2 + 50 });
  });

  it('keeps the archer inside the play area', () => {
    const level = new Level(HEIGHT);
    level.moveArcher(-10_000);
    expect(level.archerY).toBe(ARCHER_MARGIN);
    level.moveArcher(10_000);
    expect(level.archerY).toBe(HEIGHT - ARCHER_MARGIN);
    level.moveArcher(Number.NaN);
    expect(level.archerY).toBe(HEIGHT - ARCHER_MARGIN);
  });

  it('cannot waste arrows while the last popped balloons fall', () => {
    const level = new Level(HEIGHT);
    level.load();
    level.draw();
    popAll(level);
    expect(level.release()).toBe(false);
    expect(level).toMatchObject({ bow: 'loaded', arrowsLeft: 15 });
  });
});

describe('arrows', () => {
  it('fly horizontally to the right and disappear past the edge', () => {
    const level = new Level(HEIGHT);
    fire(level);
    const { y } = level.flyingArrows[0]!;
    run(level, 0.5);
    expect(level.flyingArrows[0]!.x).toBeCloseTo(ARROW_START_X + ARROW_SPEED * 0.5, -2);
    expect(level.flyingArrows[0]!.y).toBe(y);
    run(level, (WORLD_WIDTH + ARROW_LENGTH) / ARROW_SPEED);
    expect(level.flyingArrows).toHaveLength(0);
  });

  it('pass through balloons and pop each one hit for 5 points', () => {
    const level = new Level(HEIGHT);
    placeRow(level, level.archerY + BALLOON_RADIUS_Y);
    fire(level);
    runUntil(level, () => level.flyingArrows.length === 0);
    const popped = level.balloons.filter(({ status }) => status !== 'rising').length;
    expect(popped).toBeGreaterThan(5);
    expect(level.score).toBe(popped * 5);
  });

  it.each([1 / 240, 1 / 60, 1 / 20, MAX_STEP_SECONDS, 5])('hit the same balloons with a %f s frame', (step) => {
    const level = new Level(HEIGHT);
    placeRow(level, level.archerY + 10);
    fire(level);
    for (let i = 0; i < 1000 && level.flyingArrows.length > 0; i += 1) level.update(step);
    // 0.8 s after the shot the row has risen above the arrow, which is then between the 9th and 10th balloon.
    expect(level.score).toBe(9 * 5);
  });

  it('do not hit hidden or already popped balloons', () => {
    const level = new Level(HEIGHT);
    placeRow(level, level.archerY);
    level.balloons.forEach((balloon, index) => {
      balloon.status = index === 0 ? 'hidden' : 'falling';
      balloon.hiddenSeconds = 100;
    });
    level.flyingArrows.push({ x: ARROW_START_X, y: level.archerY });
    run(level, 1);
    expect(level.score).toBe(0);
  });
});

describe('pathHitsEllipse', () => {
  it('detects a path that starts and ends outside', () => {
    expect(pathHitsEllipse(-500, 0, 1000, 0, 20, 25)).toBe(true);
    expect(pathHitsEllipse(-500, 24, 1000, 0, 20, 25)).toBe(true);
  });

  it('ignores paths that miss, stop short or point away', () => {
    expect(pathHitsEllipse(-500, 26, 1000, 0, 20, 25)).toBe(false);
    expect(pathHitsEllipse(-500, 0, 400, 0, 20, 25)).toBe(false);
    expect(pathHitsEllipse(30, 0, 100, 0, 20, 25)).toBe(false);
  });
});

describe('end of the level', () => {
  it('is won only when the last popped balloon has finished falling, with a bonus per arrow left', () => {
    const level = new Level(HEIGHT);
    level.arrowsLeft = 12;
    level.score = 75;
    popAll(level);
    level.update(FRAME);
    expect(level).toMatchObject({ phase: 'playing', score: 75 });
    runUntil(level, () => level.phase !== 'playing');
    expect(level).toMatchObject({ phase: 'won', bonus: 120, score: 195 });
    expect(level.balloons.every(({ status }) => status === 'gone')).toBe(true);
    run(level, 1);
    expect(level.score).toBe(195);
  });

  it('is lost once the last arrow has flown out and a balloon is intact', () => {
    const level = new Level(HEIGHT);
    for (let i = 0; i < 14; i += 1) waste(level);
    expect(level).toMatchObject({ phase: 'playing', arrowsLeft: 1 });
    placeRow(level, level.height);
    fire(level);
    level.update(FRAME);
    expect(level).toMatchObject({ phase: 'playing', arrowsLeft: 0 });
    expect(level.load()).toBe(false);
    runUntil(level, () => level.flyingArrows.length === 0);
    expect(level).toMatchObject({ phase: 'lost', bonus: 0 });
  });

  it('is won when the last arrow in flight pops the last balloon', () => {
    const level = new Level(HEIGHT);
    level.arrowsLeft = 1;
    popAll(level, 14);
    level.balloons[14]!.y = level.archerY + BALLOON_RADIUS_Y + 10;
    fire(level);
    runUntil(level, () => level.phase !== 'playing');
    expect(level).toMatchObject({ phase: 'won', bonus: 0, score: 5 });
  });

  it('stops the game', () => {
    const level = new Level(HEIGHT);
    level.phase = 'lost';
    const { archerY } = level;
    level.moveArcher(40);
    run(level, 1);
    expect(level.load()).toBe(false);
    expect(level.archerY).toBe(archerY);
  });
});

describe('level 2', () => {
  const byColor = (level: Level, color: BalloonColor): Balloon[] =>
    level.balloons.filter((balloon) => balloon.color === color);

  /** Leaves only the given balloons in play. */
  function keepOnly(level: Level, ...kept: Balloon[]): void {
    for (const balloon of level.balloons) if (!kept.includes(balloon)) balloon.status = 'gone';
  }

  it('has 10 red and 3 yellow balloons, with yellow ones between red ones', () => {
    const level = new Level(HEIGHT, 2);
    expect(level).toMatchObject({ number: 2, name: 'More target practice', isLast: false, arrowsLeft: 15 });
    expect(byColor(level, 'red')).toHaveLength(10);
    expect(byColor(level, 'yellow')).toHaveLength(3);
    level.balloons.forEach((balloon, index) => {
      if (balloon.color === 'red') return;
      expect(level.balloons[index - 1]?.color).toBe('red');
      expect(level.balloons[index + 1]?.color).toBe('red');
    });
  });

  it.each([MIN_WORLD_HEIGHT, HEIGHT, MAX_WORLD_HEIGHT])(
    'starts with every balloon on screen, scattered in columns that never overlap, at height %d',
    (height) => {
      const { balloons } = new Level(height, 2);
      for (const { x, y } of balloons) {
        expect(x - BALLOON_RADIUS_X).toBeGreaterThan(ARROW_START_X);
        expect(x + BALLOON_RADIUS_X).toBeLessThan(WORLD_WIDTH);
        expect(y - BALLOON_RADIUS_Y).toBeGreaterThan(0);
        expect(y + BALLOON_RADIUS_Y + BALLOON_TAIL).toBeLessThanOrEqual(height);
      }
      for (let i = 1; i < balloons.length; i += 1) {
        expect(balloons[i]!.x - balloons[i - 1]!.x).toBeGreaterThan(2 * BALLOON_RADIUS_X);
        expect(Math.abs(balloons[i]!.y - balloons[i - 1]!.y)).toBeGreaterThan(BALLOON_RADIUS_Y);
      }
      expect(new Set(balloons.map(({ y }) => Math.round(y))).size).toBe(balloons.length);
    },
  );

  it('moves red balloons at the usual speed and each yellow one at its own', () => {
    const level = new Level(HEIGHT, 2);
    const before = level.balloons.map(({ y }) => y);
    level.update(MAX_STEP_SECONDS);
    const speeds = level.balloons.map(({ y }, index) => (before[index]! - y) / MAX_STEP_SECONDS);
    const yellowSpeeds = speeds.filter((_, index) => level.balloons[index]!.color === 'yellow');
    speeds.forEach((speed, index) => {
      if (level.balloons[index]!.color === 'red') expect(speed).toBeCloseTo(BALLOON_RISE_SPEED);
    });
    expect(new Set([BALLOON_RISE_SPEED, ...yellowSpeeds.map(Math.round)]).size).toBe(4);
  });

  it('hides a yellow balloon for 2 seconds, then brings it back on the same X', () => {
    const level = new Level(HEIGHT, 2);
    const balloon = byColor(level, 'yellow')[0]!;
    const { x } = balloon;
    runUntil(level, () => balloon.status === 'hidden');
    run(level, BALLOON_HIDDEN_SECONDS - 0.1);
    expect(balloon.status).toBe('hidden');
    run(level, 0.2);
    expect(balloon).toMatchObject({ x, status: 'rising' });
    expect(balloon.y).toBeGreaterThan(HEIGHT);
  });

  it.each([
    [100, 75],
    [10, 5],
  ])('takes 30 points for a yellow balloon, never going below zero (from %d)', (startScore, expected) => {
    const level = new Level(HEIGHT, 2, startScore);
    const [target, spare] = byColor(level, 'red').slice(-2);
    const avoid = byColor(level, 'yellow')[0]!;
    keepOnly(level, target!, spare!, avoid);
    spare!.y = level.height;
    avoid.y = level.archerY + 10;
    target!.y = level.archerY + BALLOON_RADIUS_Y;
    fire(level);
    runUntil(level, () => level.flyingArrows.length === 0);
    expect(avoid.status).toBe('falling');
    // The yellow balloon comes first, and the red one then adds its 5 points.
    expect(level).toMatchObject({ phase: 'playing', score: expected });
  });

  it('is won with yellow balloons intact, and adds the bonus to the score carried over', () => {
    const level = new Level(HEIGHT, 2, 195);
    level.arrowsLeft = 4;
    for (const balloon of byColor(level, 'red')) balloon.status = 'falling';
    expect(level.load()).toBe(false);
    level.update(FRAME);
    expect(level.phase).toBe('playing');
    runUntil(level, () => level.phase !== 'playing');
    expect(level).toMatchObject({ phase: 'won', startScore: 195, bonus: 40, score: 235 });
    expect(byColor(level, 'yellow').every(({ status }) => status === 'rising')).toBe(true);
  });

  it('waits for a popped yellow balloon to finish falling before it is won', () => {
    const level = new Level(HEIGHT, 2);
    const avoid = byColor(level, 'yellow')[0]!;
    keepOnly(level, avoid);
    avoid.status = 'falling';
    avoid.y = 0;
    run(level, 1);
    expect(level.phase).toBe('playing');
    runUntil(level, () => level.phase !== 'playing');
    expect(level.phase).toBe('won');
    expect(avoid.status).toBe('gone');
  });

  it('is lost without arrows while a red balloon is intact, keeping the score', () => {
    const level = new Level(HEIGHT, 2, 80);
    keepOnly(level, byColor(level, 'red')[0]!);
    level.arrowsLeft = 1;
    waste(level);
    expect(level).toMatchObject({ phase: 'lost', bonus: 0, score: 80 });
  });

  it('follows level 1', () => {
    expect(new Level(HEIGHT)).toMatchObject({ number: 1, isLast: false, startScore: 0 });
  });
});

describe('level 3', () => {
  /** A repeatable stand-in for Math.random. */
  function seeded(seed = 1): () => number {
    let state = seed;
    return () => {
      state = (state * 16_807) % 2_147_483_647;
      return state / 2_147_483_647;
    };
  }

  const start = (height = HEIGHT, score = 0): Level => new Level(height, 3, score, seeded());

  /** Leaves only these bubbles, by column. */
  function keepOnly(level: Level, ...columns: number[]): void {
    level.bubbles.forEach((bubble, index) => {
      if (!columns.includes(index)) bubble.status = 'gone';
    });
  }

  it('is the last level, with the score carried over, 15 arrows and 15 bubbles', () => {
    const level = start(HEIGHT, 195);
    expect(level).toMatchObject({ name: 'Bouncing bubbles', isLast: true, score: 195, arrowsLeft: 15, balloons: [] });
    expect(level.bubbles).toHaveLength(15);
    expect(() => new Level(HEIGHT, 4)).toThrow(RangeError);
  });

  it.each([MIN_WORLD_HEIGHT, MAX_WORLD_HEIGHT])('starts with whole bubbles at random heights, at height %d', (height) => {
    const { bubbles } = start(height);
    for (let i = 1; i < bubbles.length; i += 1) {
      expect(bubbles[i]!.x - bubbles[i - 1]!.x).toBeGreaterThan(2 * BUBBLE_RADIUS);
    }
    expect(bubbles[0]!.x - BUBBLE_RADIUS).toBeGreaterThan(ARROW_START_X);
    expect(bubbles.at(-1)!.x + BUBBLE_RADIUS).toBeLessThan(WORLD_WIDTH);
    expect(new Set(bubbles.map(({ y }) => y)).size).toBe(15);
    expect(bubbles.map(({ y }) => y)).not.toEqual(new Level(height, 3, 0, seeded(2)).bubbles.map(({ y }) => y));

    // The random source covers the whole height, and no more.
    expect(new Level(height, 3, 0, () => 0).bubbles[0]!.y).toBe(BUBBLE_RADIUS);
    expect(new Level(height, 3, 0, () => 1).bubbles[0]!.y).toBe(height - BUBBLE_RADIUS);
  });

  it('starts every bubble upwards at the same speed', () => {
    const level = new Level(HEIGHT, 3, 0, () => 0.5);
    level.update(FRAME);
    for (const { y } of level.bubbles) expect(HEIGHT / 2 - y).toBeCloseTo(BUBBLE_SPEED * FRAME);
  });

  it.each([MIN_WORLD_HEIGHT, MAX_WORLD_HEIGHT])('bounces whole bubbles off both edges, at height %d', (height) => {
    const level = start(height);
    const startYs = level.bubbles.map(({ y }) => y);
    const columns = level.bubbles.map(({ x }) => x);
    const seen = level.bubbles.map(() => new Set<number>());
    const period = (2 * (height - 2 * BUBBLE_RADIUS)) / BUBBLE_SPEED;
    const steps = Math.ceil(period / FRAME);
    for (let i = 0; i < steps; i += 1) {
      level.update(period / steps);
      level.bubbles.forEach(({ y, direction }, index) => {
        expect(y).toBeGreaterThanOrEqual(BUBBLE_RADIUS);
        expect(y).toBeLessThanOrEqual(height - BUBBLE_RADIUS);
        seen[index]!.add(direction);
      });
    }
    // Up and down once, so back at the start: no speed or time is lost in a bounce.
    level.bubbles.forEach(({ y }, index) => expect(y).toBeCloseTo(startYs[index]!, 4));
    expect(level.bubbles.map(({ x }) => x)).toEqual(columns);
    expect(seen.every(({ size }) => size === 2)).toBe(true);
  });

  it('pops every bubble in the path of an arrow, for 30 points each', () => {
    const level = start();
    keepOnly(level, 0, 1, 2, 14);
    for (const bubble of level.bubbles) bubble.y = level.archerY;
    level.bubbles[14]!.y = HEIGHT - BUBBLE_RADIUS;
    fire(level);
    runUntil(level, () => level.flyingArrows.length === 0);
    expect(level.bubbles.filter(({ status }) => status === 'freed' || status === 'gone')).toHaveLength(14);
    expect(level).toMatchObject({ phase: 'playing', score: 90 });
  });

  it.each([1 / 240, 1 / 60, 1 / 20, MAX_STEP_SECONDS, 5])('hits the same bubbles with a %f s frame', (step) => {
    const popped = (seconds: number, archerY: number, direction: 1 | -1): number[] => {
      const level = start();
      for (const bubble of level.bubbles) bubble.direction = direction;
      level.archerY = archerY;
      fire(level);
      while (level.flyingArrows.length > 0) level.update(seconds);
      return level.bubbles.flatMap(({ status }, index) => (status === 'bouncing' ? [] : [index]));
    };
    let total = 0;
    for (let y = ARCHER_MARGIN; y <= HEIGHT - ARCHER_MARGIN; y += 16) {
      for (const direction of [1, -1] as const) {
        const expected = popped(1 / 1000, y, direction);
        expect(popped(step, y, direction)).toEqual(expected);
        total += expected.length;
      }
    }
    expect(total).toBeGreaterThan(20);
  });

  it('never has a bubble bounce within reach of an arrow, which hit detection relies on', () => {
    expect(ARCHER_MARGIN).toBeGreaterThan(2 * BUBBLE_RADIUS + BUBBLE_SPEED * MAX_STEP_SECONDS);
  });

  it('sends a free butterfly diagonally up and to the right, and no arrow can hit it', () => {
    const level = start();
    keepOnly(level, 0, 14);
    const butterfly = level.bubbles[0]!;
    level.bubbles[14]!.y = BUBBLE_RADIUS;
    butterfly.status = 'freed';
    butterfly.y = level.archerY;
    const { x, y } = butterfly;
    level.flyingArrows.push({ x: x - 100, y });
    run(level, 0.5);
    expect(butterfly.x - x).toBeCloseTo(y - butterfly.y);
    expect(butterfly.x - x).toBeGreaterThanOrEqual(BUTTERFLY_SPEED * 0.5 - 0.001);
    expect(level.score).toBe(0);
    expect(level.bubbles[14]!.status).toBe('bouncing');
  });

  it('is won only once the last butterfly is out of sight, and allows no shot meanwhile', () => {
    const level = start(HEIGHT, 100);
    keepOnly(level, 3);
    const last = level.bubbles[3]!;
    last.y = level.archerY + BUBBLE_RADIUS;
    level.arrowsLeft = 8;
    fire(level);
    runUntil(level, () => last.status === 'freed');
    expect(level.load()).toBe(false);
    runUntil(level, () => level.phase !== 'playing');
    expect(last.x - BUBBLE_RADIUS >= WORLD_WIDTH || last.y + BUBBLE_RADIUS <= 0).toBe(true);
    expect(last.status).toBe('gone');
    expect(level).toMatchObject({ phase: 'won', arrowsLeft: 7, bonus: 70, score: 200 });
  });

  it('is lost once the last arrow has flown out and a bubble remains', () => {
    const level = start(HEIGHT, 100);
    keepOnly(level, 0);
    level.bubbles[0]!.y = HEIGHT - BUBBLE_RADIUS;
    level.arrowsLeft = 1;
    fire(level);
    level.update(FRAME);
    expect(level).toMatchObject({ phase: 'playing', arrowsLeft: 0 });
    runUntil(level, () => level.flyingArrows.length === 0);
    expect(level).toMatchObject({ phase: 'lost', bonus: 0, score: 100 });
  });

  it.each([
    [MAX_WORLD_HEIGHT, MIN_WORLD_HEIGHT],
    [MIN_WORLD_HEIGHT, MAX_WORLD_HEIGHT],
  ])('keeps bubbles whole, spread out and reachable when the height goes from %d to %d', (from, to) => {
    const level = start(from);
    level.resize(to);
    // The same places as if the level had started at this height.
    level.bubbles.forEach(({ y }, index) => expect(y).toBeCloseTo(start(to).bubbles[index]!.y));
    const reached = level.bubbles.map(() => false);
    for (let i = 0; i < 40 / FRAME; i += 1) {
      level.update(FRAME);
      level.bubbles.forEach(({ y }, index) => {
        expect(y).toBeGreaterThanOrEqual(BUBBLE_RADIUS);
        expect(y).toBeLessThanOrEqual(to - BUBBLE_RADIUS);
        reached[index] ||= y >= ARCHER_MARGIN && y <= to - ARCHER_MARGIN;
      });
    }
    expect(reached.every(Boolean)).toBe(true);
  });
});

describe('time and size', () => {
  it('limits the effect of a very long frame', () => {
    const level = new Level(HEIGHT);
    const before = level.balloons[0]!.y;
    level.update(60);
    expect(before - level.balloons[0]!.y).toBeCloseTo(BALLOON_RISE_SPEED * MAX_STEP_SECONDS);
  });

  it.each([0, -1, Number.NaN])('ignores a frame of %d s', (seconds) => {
    const level = new Level(HEIGHT);
    const before = level.balloons[0]!.y;
    level.update(seconds);
    expect(level.balloons[0]!.y).toBe(before);
  });

  it('keeps the archer and balloons reachable when the screen changes shape', () => {
    const level = new Level(5000);
    expect(level.height).toBe(MAX_WORLD_HEIGHT);
    placeRow(level, 1100);
    level.moveArcher(1000);
    level.resize(100);
    expect(level.height).toBe(MIN_WORLD_HEIGHT);
    expect(level.archerY).toBe(MIN_WORLD_HEIGHT - ARCHER_MARGIN);
    expect(level.balloons[0]!.y).toBe(MIN_WORLD_HEIGHT + BALLOON_RADIUS_Y);
  });
});

describe('addPoints', () => {
  it('never goes below zero', () => {
    expect(addPoints(10, -30)).toBe(0);
    expect(addPoints(10, 5)).toBe(15);
  });
});
