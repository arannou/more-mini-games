/** Rules of a round of Right Garage. No rendering, no browser API. */

import {
  MIDDLE,
  generateNetwork,
  poseOnTile,
  shuffle,
  tileCenter,
  tileLength,
  type CarColor,
  type Exit,
  type Network,
  type Pose,
  type Random,
  type Tile,
} from './network';

interface LevelDefinition {
  readonly garages: number;
  readonly cars: number;
  /** Time between two departures. */
  readonly departureSeconds: number;
}

const LEVELS: readonly LevelDefinition[] = [{ garages: 3, cars: 15, departureSeconds: 3.2 }];

export const POINTS_PER_CAR = 100;
/** World units per second, the same for every car so that none catches up with another. */
export const CAR_SPEED = 90;
export const CAR_LENGTH = 44;
/** Time to look at the network before the first car enters. */
export const FIRST_DEPARTURE_SECONDS = 2;
/** Time during which the result of an arrival is shown at the garage. */
export const ARRIVAL_SECONDS = 1.3;
/** How far from the middle of a junction a tap still changes it. */
export const TAP_RADIUS = 65;
/** A longer frame, such as after a stall, only advances the game by this much. */
export const MAX_STEP_SECONDS = 0.1;

export interface Car {
  readonly color: CarColor;
  /** Index of the tile the car is on. */
  tile: number;
  /** Chosen when the car enters the tile. Nothing changes it afterwards. */
  exit: Exit | undefined;
  /** Distance travelled on the tile. */
  distance: number;
}

/** The latest arrival at a garage, while its result is shown. */
export interface Arrival {
  readonly correct: boolean;
  seconds: number;
}

export type RoundPhase =
  | 'playing'
  /** Every car has arrived, and the last result is still shown. */
  | 'ending'
  | 'over';

export interface RoundView {
  /** Starts at 1. */
  readonly level: number;
  readonly phase: RoundPhase;
  readonly network: Network;
  readonly cars: readonly Readonly<Car>[];
  readonly carCount: number;
  /** Cars that have not arrived yet, whether or not they have entered the network. */
  readonly carsLeft: number;
  readonly correctCount: number;
  readonly mistakes: number;
  readonly score: number;
  /** By index of the garage's tile. */
  readonly arrivals: ReadonlyMap<number, Readonly<Arrival>>;
  /** The direction a junction shows, or undefined if the tile is not a junction. */
  junctionExit(tile: number): Exit | undefined;
}

export class Round implements RoundView {
  phase: RoundPhase = 'playing';
  readonly network: Network;
  cars: Car[] = [];
  readonly carCount: number;
  correctCount = 0;
  mistakes = 0;
  score = 0;
  readonly arrivals = new Map<number, Arrival>();
  /** Colours of the cars that have not entered yet, in order. */
  private readonly waiting: CarColor[];
  private readonly departureSeconds: number;
  private secondsToDeparture = FIRST_DEPARTURE_SECONDS;
  /** Position in the exits of each junction, by index of its tile. */
  private readonly switches = new Map<number, 0 | 1>();

  constructor(
    readonly level = 1,
    random: Random = Math.random,
  ) {
    const definition = LEVELS[level - 1];
    if (!definition) throw new RangeError(`There is no level ${level}`);
    this.network = generateNetwork(definition.garages, random);
    this.carCount = definition.cars;
    this.departureSeconds = definition.departureSeconds;
    this.network.tiles.forEach((tile, index) => {
      if (tile.kind === 'junction') this.switches.set(index, random() < 0.5 ? 0 : 1);
    });
    const colors = this.network.tiles.flatMap((tile) => (tile.kind === 'garage' ? [tile.color] : []));
    // Each garage receives as many cars as the others, give or take one.
    this.waiting = shuffle(
      Array.from({ length: definition.cars }, (_, index) => colors[index % colors.length]!),
      random,
    );
  }

  get carsLeft(): number {
    return this.carCount - this.correctCount - this.mistakes;
  }

  junctionExit(tile: number): Exit | undefined {
    const position = this.switches.get(tile);
    return position === undefined ? undefined : this.network.tiles[tile]?.exits[position];
  }

  /** The junction a tap at this point is meant for. */
  junctionAt(x: number, y: number): number | undefined {
    let closest: number | undefined;
    let closestDistance = TAP_RADIUS;
    for (const index of this.switches.keys()) {
      const center = tileCenter(this.tileAt(index));
      const distance = Math.hypot(x - center.x, y - center.y);
      if (distance > closestDistance) continue;
      closest = index;
      closestDistance = distance;
    }
    return closest;
  }

  /** Points a junction to its other exit. Returns false if that is not possible now. */
  toggleJunction(tile: number): boolean {
    const position = this.switches.get(tile);
    if (this.phase !== 'playing' || position === undefined) return false;
    this.switches.set(tile, position === 0 ? 1 : 0);
    return true;
  }

  update(elapsedSeconds: number): void {
    if (this.phase === 'over' || !(elapsedSeconds > 0)) return;
    const seconds = Math.min(elapsedSeconds, MAX_STEP_SECONDS);
    for (const [tile, arrival] of this.arrivals) {
      arrival.seconds += seconds;
      if (arrival.seconds >= ARRIVAL_SECONDS) this.arrivals.delete(tile);
    }
    this.cars = this.cars.filter((car) => this.moveCar(car, CAR_SPEED * seconds));
    this.sendCars(seconds);
    if (this.carsLeft === 0) this.phase = this.arrivals.size > 0 ? 'ending' : 'over';
  }

  /** Returns false once the car has arrived. */
  private moveCar(car: Car, distance: number): boolean {
    car.distance += distance;
    for (;;) {
      const tile = this.tileAt(car.tile);
      const length = tileLength(tile, car.exit?.heading);
      if (car.distance < length) return true;
      if (tile.kind === 'garage') {
        this.receive(car, tile.color);
        return false;
      }
      car.distance -= length;
      car.tile = car.exit!.to;
      car.exit = this.junctionExit(car.tile) ?? this.tileAt(car.tile).exits[0];
    }
  }

  private receive(car: Car, garageColor: CarColor): void {
    const correct = car.color === garageColor;
    if (correct) {
      this.correctCount += 1;
      this.score += POINTS_PER_CAR * this.level;
    } else {
      this.mistakes += 1;
    }
    this.arrivals.set(car.tile, { correct, seconds: 0 });
  }

  private sendCars(seconds: number): void {
    this.secondsToDeparture -= seconds;
    if (this.secondsToDeparture > 0) return;
    const color = this.waiting.shift();
    if (!color) return;
    // Cars leave at the exact time, even between two frames, so that they stay evenly spaced.
    const distance = MIDDLE - this.secondsToDeparture * CAR_SPEED;
    this.cars.push({ color, tile: 0, exit: this.tileAt(0).exits[0], distance });
    this.secondsToDeparture += this.departureSeconds;
  }

  private tileAt(index: number): Tile {
    const tile = this.network.tiles[index];
    if (!tile) throw new RangeError(`There is no tile ${index}`);
    return tile;
  }
}

export function carPose(network: Network, car: Readonly<Car>): Pose {
  return poseOnTile(network.tiles[car.tile]!, car.exit?.heading, car.distance);
}
