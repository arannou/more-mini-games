import { describe, expect, it } from 'vitest';
import {
  COLUMNS,
  ROWS,
  generateNetwork,
  headingVector,
  poseOnTile,
  tileLength,
  type Network,
  type Random,
} from './network';

/** Repeatable random numbers. */
function seeded(seed: number): Random {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
  };
}

const networks = Array.from({ length: 200 }, (_, seed) => generateNetwork(3, seeded(seed)));

/** Number of routes from the entrance to each tile. */
function countRoutes({ tiles }: Network): number[] {
  const routes = tiles.map(() => 0);
  const visit = (index: number): void => {
    routes[index]! += 1;
    for (const { to } of tiles[index]!.exits) visit(to);
  };
  visit(0);
  return routes;
}

describe('generateNetwork', () => {
  it('has one entrance, two junctions and three garages of different colours', () => {
    for (const { tiles } of networks) {
      expect(tiles[0]?.kind).toBe('entrance');
      expect(tiles.filter(({ kind }) => kind === 'entrance')).toHaveLength(1);
      expect(tiles.filter(({ kind }) => kind === 'junction')).toHaveLength(2);
      const colors = tiles.flatMap((tile) => (tile.kind === 'garage' ? [tile.color] : []));
      expect(colors).toHaveLength(3);
      expect(new Set(colors).size).toBe(3);
    }
  });

  it('leads to every tile, and so every garage, by exactly one route', () => {
    for (const network of networks) expect(new Set(countRoutes(network))).toEqual(new Set([1]));
  });

  it('keeps every tile on the grid, without two roads on the same one', () => {
    for (const { tiles } of networks) {
      for (const { column, row } of tiles) {
        expect(column >= 0 && column < COLUMNS && row >= 0 && row < ROWS).toBe(true);
      }
      expect(new Set(tiles.map(({ column, row }) => `${column},${row}`)).size).toBe(tiles.length);
    }
  });

  it('joins each exit to the neighbouring tile it points to, never back', () => {
    for (const { tiles } of networks) {
      for (const tile of tiles) {
        expect(new Set(tile.exits.map(({ heading }) => heading)).size).toBe(tile.exits.length);
        for (const { heading, to } of tile.exits) {
          const { x, y } = headingVector(heading);
          expect(tiles[to]).toMatchObject({ column: tile.column + x, row: tile.row + y, heading });
          expect((heading - tile.heading + 4) % 4).not.toBe(2);
        }
      }
    }
  });

  it('leaves at least two roads before each junction', () => {
    for (const { tiles } of networks) {
      const check = (index: number, roads: number): void => {
        const tile = tiles[index]!;
        if (tile.kind === 'junction') expect(roads).toBeGreaterThanOrEqual(2);
        for (const { to } of tile.exits) check(to, tile.kind === 'road' ? roads + 1 : 0);
      };
      check(0, 0);
    }
  });

  it('changes from one round to the next', () => {
    expect(new Set(networks.map((network) => JSON.stringify(network))).size).toBeGreaterThan(190);
  });

  it('refuses a number of garages it has no colours for', () => {
    expect(() => generateNetwork(1)).toThrow(RangeError);
    expect(() => generateNetwork(4)).toThrow(RangeError);
  });
});

describe('poseOnTile', () => {
  it('goes smoothly from each tile to the next', () => {
    for (const { tiles } of networks) {
      for (const tile of tiles) {
        for (const { heading, to } of tile.exits) {
          const end = poseOnTile(tile, heading, tileLength(tile, heading));
          const next = tiles[to]!;
          const start = poseOnTile(next, next.exits[0]?.heading, 0);
          expect(end.x).toBeCloseTo(start.x);
          expect(end.y).toBeCloseTo(start.y);
          expect(Math.cos(end.angle - start.angle)).toBeCloseTo(1);
        }
      }
    }
  });
});
