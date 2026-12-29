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
  Level,
  MAX_STEP_SECONDS,
  MAX_WORLD_HEIGHT,
  MIN_WORLD_HEIGHT,
  WORLD_WIDTH,
  addPoints,
  pathHitsEllipse,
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
