/**
 * The road network of Right Garage. No rendering, no browser API.
 *
 * The network is a tree laid on a grid of square tiles: one entrance, junctions
 * with two exits, and garages at the ends. A tile holds a single road, so roads
 * never cross and each garage is reached by exactly one route.
 * Distances are in world units. Y grows downwards.
 */

export const TILE_SIZE = 110;
export const COLUMNS = 8;
export const ROWS = 4;
export const WORLD_WIDTH = COLUMNS * TILE_SIZE;
export const WORLD_HEIGHT = ROWS * TILE_SIZE;

/** Distance past the middle of its tile at which a car is inside its garage. */
const GARAGE_DEPTH = 10;
/** Roads between the entrance or a junction and the next junction: time to prepare it. */
const ROADS_TO_JUNCTION = { min: 2, max: 3 };
const ROADS_TO_GARAGE = { min: 1, max: 4 };
const TURN_CHANCE = 0.4;
/** Smallest number of columns the network covers, so that it is not packed in a corner. */
const MIN_COLUMNS_USED = 6;
/** More than four attempts in five succeed with three garages. */
const MAX_ATTEMPTS = 200;

export const CAR_COLORS = ['red', 'blue', 'yellow'] as const;
export type CarColor = (typeof CAR_COLORS)[number];

/** Right, down, left and up: quarter turns clockwise from the right. */
export type Heading = 0 | 1 | 2 | 3;
const HEADINGS: readonly Heading[] = [0, 1, 2, 3];

export interface Exit {
  readonly heading: Heading;
  /** Index of the tile it leads to. */
  readonly to: number;
}

interface TilePlace {
  readonly column: number;
  readonly row: number;
  /** Direction in which cars enter the tile. */
  readonly heading: Heading;
}

export type Tile = TilePlace &
  (
    | { readonly kind: 'entrance' | 'road'; readonly exits: readonly [Exit] }
    | { readonly kind: 'junction'; readonly exits: readonly [Exit, Exit] }
    | { readonly kind: 'garage'; readonly exits: readonly []; readonly color: CarColor }
  );

export interface Network {
  /** The entrance comes first. */
  readonly tiles: readonly Tile[];
}

export interface Pose {
  readonly x: number;
  readonly y: number;
  /** In radians, clockwise from the right. */
  readonly angle: number;
}

/** Gives numbers from 0 (included) to 1 (excluded), like Math.random. */
export type Random = () => number;

export function generateNetwork(garageCount: number, random: Random = Math.random): Network {
  if (!Number.isInteger(garageCount) || garageCount < 2 || garageCount > CAR_COLORS.length) {
    throw new RangeError(`Cannot make a network with ${garageCount} garages`);
  }
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt += 1) {
    const tiles = tryToBuild(shuffle(CAR_COLORS, random).slice(0, garageCount), random);
    if (tiles && isSpreadOut(tiles)) return { tiles };
  }
  throw new Error(`No network found with ${garageCount} garages`);
}

/** Puts items in a random order, without changing the original list. */
export function shuffle<T>(items: readonly T[], random: Random): T[] {
  return items
    .map((item) => ({ item, order: random() }))
    .sort((a, b) => a.order - b.order)
    .map(({ item }) => item);
}

/** Distance at the middle of any tile, where cars start at the entrance. */
export const MIDDLE = TILE_SIZE / 2;

/** Distance a car travels from the edge where it enters a tile to where it leaves or stops. */
export function tileLength(tile: Tile, exit: Heading | undefined): number {
  if (tile.kind === 'garage') return MIDDLE + GARAGE_DEPTH;
  return exit === undefined || exit === tile.heading ? TILE_SIZE : (MIDDLE * Math.PI) / 2;
}

export function tileCenter({ column, row }: TilePlace): { x: number; y: number } {
  return { x: (column + 0.5) * TILE_SIZE, y: (row + 0.5) * TILE_SIZE };
}

export function headingVector(heading: Heading): { x: number; y: number } {
  return { x: [1, 0, -1, 0][heading]!, y: [0, 1, 0, -1][heading]! };
}

/** Where a car is after some distance on a tile, on its way to an exit. Turns are quarter circles. */
export function poseOnTile(tile: Tile, exit: Heading | undefined, distance: number): Pose {
  const center = tileCenter(tile);
  const ahead = headingVector(tile.heading);
  const baseAngle = (tile.heading * Math.PI) / 2;
  if (exit === undefined || exit === tile.heading) {
    const offset = distance - MIDDLE;
    return { x: center.x + ahead.x * offset, y: center.y + ahead.y * offset, angle: baseAngle };
  }
  const side = headingVector(exit);
  const turned = distance / MIDDLE;
  const forward = MIDDLE * (Math.sin(turned) - 1);
  const sideways = MIDDLE * (1 - Math.cos(turned));
  return {
    x: center.x + ahead.x * forward + side.x * sideways,
    y: center.y + ahead.y * forward + side.y * sideways,
    angle: baseAngle + (exit === turn(tile.heading, 1) ? turned : -turned),
  };
}

export function turn(heading: Heading, quarters: number): Heading {
  return HEADINGS[(heading + quarters + 4) % 4]!;
}

function isSpreadOut(tiles: readonly Tile[]): boolean {
  const columns = tiles.map(({ column }) => column);
  const rows = new Set(tiles.map(({ row }) => row));
  return Math.max(...columns) - Math.min(...columns) + 1 >= MIN_COLUMNS_USED && rows.size === ROWS;
}

/** Grows a network from a random entrance. May give up, when there is no room left for the last roads. */
function tryToBuild(colors: readonly CarColor[], random: Random): Tile[] | undefined {
  /** Where each tile is, known before what is beyond it. */
  const places: TilePlace[] = [];
  const tiles: Tile[] = [];
  const pick = (min: number, max: number): number => min + Math.floor(random() * (max - min + 1));

  const isFree = ({ column, row }: TilePlace): boolean =>
    column >= 0 &&
    column < COLUMNS &&
    row >= 0 &&
    row < ROWS &&
    !places.some((place) => place.column === column && place.row === row);

  /** Tries each option in turn, and takes back the tiles of those that fail. */
  const firstThatFits = <T, R>(options: readonly T[], build: (option: T) => R | undefined): R | undefined => {
    const count = places.length;
    for (const option of options) {
      const result = build(option);
      if (result !== undefined) return result;
      places.length = count;
      tiles.length = Math.min(tiles.length, count);
    }
    return undefined;
  };

  /** Adds the tile next to another one, and everything beyond it. Returns its index. */
  const grow = (
    from: TilePlace,
    heading: Heading,
    roadsLeft: number,
    targets: readonly CarColor[],
  ): number | undefined => {
    const ahead = headingVector(heading);
    const place = { column: from.column + ahead.x, row: from.row + ahead.y, heading };
    if (!isFree(place)) return undefined;
    const index = places.push(place) - 1;
    const sides = shuffle([turn(heading, 1), turn(heading, -1)], random);

    let tile: Tile | undefined;
    const [color] = targets;
    if (roadsLeft > 0) {
      const exits = random() < TURN_CHANCE ? [...sides, heading] : [heading, ...sides];
      tile = firstThatFits(exits, (exit): Tile | undefined => {
        const to = grow(place, exit, roadsLeft - 1, targets);
        return to === undefined ? undefined : { ...place, kind: 'road', exits: [{ heading: exit, to }] };
      });
    } else if (targets.length === 1 && color) {
      tile = { ...place, kind: 'garage', exits: [], color };
    } else {
      const [left, right] = sides as [Heading, Heading];
      const pairs: [Heading, Heading][] = [
        [left, right],
        [heading, left],
        [right, heading],
      ];
      const split = pick(1, targets.length - 1);
      tile = firstThatFits(shuffle(pairs, random), ([first, second]): Tile | undefined => {
        const toFirst = growBranch(place, first, targets.slice(0, split));
        if (toFirst === undefined) return undefined;
        const toSecond = growBranch(place, second, targets.slice(split));
        if (toSecond === undefined) return undefined;
        return {
          ...place,
          kind: 'junction',
          exits: [
            { heading: first, to: toFirst },
            { heading: second, to: toSecond },
          ],
        };
      });
    }
    if (!tile) return undefined;
    tiles[index] = tile;
    return index;
  };

  const growBranch = (from: TilePlace, heading: Heading, targets: readonly CarColor[]): number | undefined => {
    const { min, max } = targets.length === 1 ? ROADS_TO_GARAGE : ROADS_TO_JUNCTION;
    return grow(from, heading, pick(min, max), targets);
  };

  // The entrance is at the edge of the grid and leads away from it.
  const heading = HEADINGS[pick(0, 3)]!;
  const entrance: TilePlace = {
    column: heading === 0 ? 0 : heading === 2 ? COLUMNS - 1 : pick(0, COLUMNS - 1),
    row: heading === 1 ? 0 : heading === 3 ? ROWS - 1 : pick(0, ROWS - 1),
    heading,
  };
  places.push(entrance);
  const to = growBranch(entrance, heading, colors);
  if (to === undefined) return undefined;
  tiles[0] = { ...entrance, kind: 'entrance', exits: [{ heading, to }] };
  return tiles;
}
