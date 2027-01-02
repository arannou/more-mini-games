import { describe, expect, it } from 'vitest';
import { tileCenter, type CarColor } from './network';
import { ARRIVAL_SECONDS, CAR_LENGTH, CAR_SPEED, MAX_STEP_SECONDS, Round, carPose } from './rules';

const FRAME = 1 / 60;

function junctions(round: Round): number[] {
  return round.network.tiles.flatMap(({ kind }, index) => (kind === 'junction' ? [index] : []));
}

/** Whether the garage of this colour is on the tile or beyond it. */
function leadsTo(round: Round, index: number, color: CarColor): boolean {
  const tile = round.network.tiles[index]!;
  return tile.kind === 'garage' ? tile.color === color : tile.exits.some(({ to }) => leadsTo(round, to, color));
}

/** Sets the junction ahead of each car as a perfect player would, or the opposite. */
function steer(round: Round, wellPlayed: boolean): void {
  for (const car of round.cars) {
    const next = car.exit?.to;
    const exit = next === undefined ? undefined : round.junctionExit(next);
    if (next === undefined || !exit || !leadsTo(round, next, car.color)) continue;
    if (leadsTo(round, exit.to, car.color) !== wellPlayed) round.toggleJunction(next);
  }
}

function runUntil(round: Round, condition: () => boolean, eachFrame = (): void => {}): void {
  for (let elapsed = 0; elapsed < 200; elapsed += FRAME) {
    if (condition()) return;
    eachFrame();
    round.update(FRAME);
  }
  throw new Error('Condition not reached');
}

function playToEnd(round: Round, wellPlayed: boolean): void {
  runUntil(round, () => round.phase === 'over', () => steer(round, wellPlayed));
}

describe('Round', () => {
  it('starts empty, with 15 cars to come', () => {
    const round = new Round();
    expect(round).toMatchObject({ level: 1, phase: 'playing', score: 0, mistakes: 0, carsLeft: 15, cars: [] });
    expect(() => new Round(2)).toThrow(RangeError);
  });

  it('gives 100 points for each car brought to its garage', () => {
    const round = new Round();
    playToEnd(round, true);
    expect(round).toMatchObject({ score: 1500, correctCount: 15, mistakes: 0, carsLeft: 0, cars: [] });
  });

  it('counts a mistake, without points, for each car in another garage', () => {
    const round = new Round();
    playToEnd(round, false);
    expect(round).toMatchObject({ score: 0, correctCount: 0, mistakes: 15, carsLeft: 0 });
  });

  it('lets a car enter while another is on the network, without any overlap', () => {
    for (let game = 0; game < 20; game += 1) {
      const round = new Round();
      let most = 0;
      runUntil(
        round,
        () => round.phase === 'over',
        () => {
          steer(round, game % 2 === 0);
          most = Math.max(most, round.cars.length);
          const poses = round.cars.map((car) => carPose(round.network, car));
          poses.forEach((a, index) => {
            for (const b of poses.slice(index + 1)) {
              expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(CAR_LENGTH);
            }
          });
        },
      );
      expect(most).toBeGreaterThan(1);
    }
  });

  it('shows each arrival at the garage for a moment', () => {
    const round = new Round();
    runUntil(round, () => round.carsLeft === 14, () => steer(round, true));
    const arrivals = [...round.arrivals].map(([tile, { correct }]) => [round.network.tiles[tile]?.kind, correct]);
    expect(arrivals).toEqual([['garage', true]]);
    for (let elapsed = 0; elapsed <= ARRIVAL_SECONDS; elapsed += FRAME) round.update(FRAME);
    expect(round.arrivals.size).toBe(0);
  });

  it('shows the last arrival before the round is over', () => {
    const round = new Round();
    runUntil(round, () => round.carsLeft === 0);
    expect(round.phase).toBe('ending');
    expect(round.arrivals.size).toBeGreaterThan(0);
    expect(round.toggleJunction(junctions(round)[0]!)).toBe(false);
    runUntil(round, () => round.phase === 'over');
    expect(round.arrivals.size).toBe(0);
  });

  it('advances only a little after a long frame', () => {
    const round = new Round();
    runUntil(round, () => round.cars.length === 1);
    const before = round.cars[0]!.distance;
    round.update(60);
    expect(round.cars[0]!.distance - before).toBeCloseTo(CAR_SPEED * MAX_STEP_SECONDS);
    round.update(Number.NaN);
    expect(round.cars).toHaveLength(1);
  });
});

describe('junctions', () => {
  it('keep their direction until the next tap', () => {
    const round = new Round();
    const [junction] = junctions(round) as [number];
    const first = round.junctionExit(junction);
    expect(round.toggleJunction(junction)).toBe(true);
    const second = round.junctionExit(junction);
    expect(second).not.toEqual(first);
    runUntil(round, () => round.carsLeft < 15);
    expect(round.junctionExit(junction)).toEqual(second);
    round.toggleJunction(junction);
    expect(round.junctionExit(junction)).toEqual(first);
  });

  it('send a car where they point when it reaches them, and not where they point later', () => {
    const round = new Round();
    const [junction] = junctions(round) as [number];
    runUntil(round, () => round.cars[0]?.exit?.to === junction);
    round.toggleJunction(junction);
    const chosen = round.junctionExit(junction)!;
    runUntil(round, () => round.cars[0]?.tile === junction);
    round.toggleJunction(junction);
    expect(round.junctionExit(junction)).not.toEqual(chosen);
    runUntil(round, () => round.cars[0]?.tile !== junction);
    expect(round.cars[0]?.tile).toBe(chosen.to);
  });

  it('are found by a tap near them only', () => {
    const round = new Round();
    for (const junction of junctions(round)) {
      const { x, y } = tileCenter(round.network.tiles[junction]!);
      expect(round.junctionAt(x + 30, y - 30)).toBe(junction);
    }
    expect(round.junctionAt(-200, -200)).toBeUndefined();
    expect(round.toggleJunction(0)).toBe(false);
  });
});
