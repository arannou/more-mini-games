import { Scene, type GameObjects } from 'phaser';
import {
  COLUMNS,
  MIDDLE,
  ROWS,
  TILE_SIZE,
  headingVector,
  poseOnTile,
  tileCenter,
  tileLength,
  turn,
  type CarColor,
  type Exit,
  type Network,
  type Pose,
  type Tile,
} from './network';
import { ARRIVAL_SECONDS, carPose, type Arrival, type RoundView } from './rules';
import { fitWorld, type Viewport } from './viewport';

const PAINT: Record<CarColor, { readonly main: number; readonly shade: number }> = {
  red: { main: 0xe0313d, shade: 0xa01722 },
  blue: { main: 0x2468d8, shade: 0x143f8c },
  yellow: { main: 0xffd22e, shade: 0xb07d00 },
};
const INK = 0x17303f;
const WHITE = 0xffffff;
const ASPHALT = 0x56616b;
const KERB = 0xd9dcd2;
const GLASS = 0xbfe3f2;
const SUCCESS = 0x1d7a3e;
const MISTAKE = 0xb3261e;

const ROAD_WIDTH = 42;
const KERB_WIDTH = 52;
const SIGN_RADIUS = 36;
/** How far roads run onto the next tile, so that no thin gap shows between the two. */
const ROAD_OVERLAP = 1;
/** Straight sides on each edge of a bend. Enough to look round. */
const BEND_STEPS = 16;

/** Draws the round. The rules live in the round itself; this scene only advances and shows it. */
export class RoundScene extends Scene {
  /** From bottom to top. Cars drive under the roofs. */
  private ground!: GameObjects.Graphics;
  private traffic!: GameObjects.Graphics;
  private roofs!: GameObjects.Graphics;
  private results!: GameObjects.Graphics;
  private drawnNetwork: Network | undefined;
  private drawnWidth = 0;
  private drawnHeight = 0;

  /**
   * @param advance Moves the game forward by some seconds, unless it is frozen.
   * @param getRound Gives the round being played, which changes when another one starts.
   */
  constructor(
    private readonly advance: (seconds: number) => void,
    private readonly getRound: () => RoundView,
  ) {
    super('round');
  }

  create(): void {
    this.ground = this.add.graphics();
    this.traffic = this.add.graphics();
    this.roofs = this.add.graphics();
    this.results = this.add.graphics();
    this.cameras.main.setOrigin(0, 0);
  }

  override update(_time: number, deltaMs: number): void {
    this.advance(deltaMs / 1000);
    const round = this.getRound();
    this.drawStillParts(round.network);

    this.traffic.clear();
    round.network.tiles.forEach((tile, index) => {
      const exit = round.junctionExit(index);
      if (exit) this.drawSign(tile, exit);
    });
    for (const car of round.cars) this.drawCar(carPose(round.network, car), car.color);

    this.results.clear();
    for (const [index, arrival] of round.arrivals) this.drawResult(round.network.tiles[index]!, arrival);
  }

  /** Draws what only changes with the network or the size of the canvas. */
  private drawStillParts(network: Network): void {
    const { width, height } = this.scale;
    if (network === this.drawnNetwork && width === this.drawnWidth && height === this.drawnHeight) return;
    this.drawnNetwork = network;
    this.drawnWidth = width;
    this.drawnHeight = height;
    const view = fitWorld(width, height);
    this.cameras.main.setZoom(view.zoom).setScroll(view.left, view.top);

    this.ground.clear();
    this.drawTrees(network, view);
    for (const tile of network.tiles) this.drawRoad(tile, KERB_WIDTH, KERB);
    for (const tile of network.tiles) this.drawRoad(tile, ROAD_WIDTH, ASPHALT);
    for (const tile of network.tiles) if (tile.kind === 'road') this.drawCenterLine(tile);

    this.roofs.clear();
    for (const tile of network.tiles) {
      if (tile.kind === 'garage') this.drawGarage(tile, tile.color);
      else if (tile.kind === 'entrance') this.drawTunnel(tile);
    }
  }

  /** Fills the tiles without a road, and the space around the grid, with trees. */
  private drawTrees({ tiles }: Network, { left, top }: Viewport): void {
    const g = this.ground;
    const taken = new Set(tiles.map(({ column, row }) => `${column},${row}`));
    const extraColumns = Math.ceil(-left / TILE_SIZE);
    const extraRows = Math.ceil(-top / TILE_SIZE);
    for (let row = -extraRows; row < ROWS + extraRows; row += 1) {
      for (let column = -extraColumns; column < COLUMNS + extraColumns; column += 1) {
        if (taken.has(`${column},${row}`)) continue;
        for (let index = 0; index < 3; index += 1) {
          // Looks random, but stays the same when the canvas changes size.
          const noise = (salt: number): number => {
            const value = Math.sin(column * 127.1 + row * 311.7 + index * 74.7 + salt * 53.3) * 43758.5;
            return value - Math.floor(value);
          };
          if (noise(0) < 0.3) continue;
          const radius = 9 + noise(1) * 8;
          const x = (column + 0.5 + (noise(2) - 0.5) * 0.66) * TILE_SIZE;
          const y = (row + 0.5 + (noise(3) - 0.5) * 0.66) * TILE_SIZE;
          g.fillStyle(0x6ba35f).fillCircle(x + 3, y + 4, radius);
          g.fillStyle(0x3f8248).fillCircle(x, y, radius);
          g.fillStyle(0x5a9c58).fillCircle(x - radius * 0.25, y - radius * 0.25, radius * 0.6);
        }
      }
    }
  }

  private drawRoad(tile: Tile, width: number, color: number): void {
    const g = this.ground;
    if (tile.kind === 'garage') {
      this.drawBlock(tile, -MIDDLE - ROAD_OVERLAP, 0, width, color);
      return;
    }
    if (tile.kind === 'entrance') {
      this.drawBlock(tile, 0, MIDDLE + ROAD_OVERLAP, width, color);
      return;
    }
    for (const { heading } of tile.exits) {
      if (heading === tile.heading) {
        this.drawBlock(tile, -MIDDLE - ROAD_OVERLAP, MIDDLE + ROAD_OVERLAP, width, color);
      } else {
        const length = tileLength(tile, heading) + 2 * ROAD_OVERLAP;
        const middle = Array.from({ length: BEND_STEPS + 1 }, (_, step) =>
          poseOnTile(tile, heading, (length * step) / BEND_STEPS - ROAD_OVERLAP),
        );
        const left = middle.map((pose) => offset(pose, 0, -width / 2));
        const right = middle.map((pose) => offset(pose, 0, width / 2));
        g.fillStyle(color).beginPath();
        for (const { x, y } of [...left, ...right.reverse()]) g.lineTo(x, y);
        g.closePath().fillPath();
      }
    }
  }

  private drawCenterLine(tile: Tile): void {
    const g = this.ground;
    const exit = tile.exits[0]?.heading;
    const length = tileLength(tile, exit);
    g.lineStyle(3, WHITE, 0.75);
    for (const middle of [1 / 6, 3 / 6, 5 / 6]) {
      const from = poseOnTile(tile, exit, length * middle - 8);
      const to = poseOnTile(tile, exit, length * middle + 8);
      g.lineBetween(from.x, from.y, to.x, to.y);
    }
  }

  /** A rectangle across the tile, between two positions along the direction cars come from. */
  private drawBlock(tile: Tile, from: number, to: number, width: number, color: number, graphics = this.ground): void {
    const { x, y } = tileCenter(tile);
    const ahead = headingVector(tile.heading);
    const side = headingVector(turn(tile.heading, 1));
    const corners = [
      [from, -width / 2],
      [to, width / 2],
    ].map(([along, across]) => ({
      x: x + ahead.x * along! + side.x * across!,
      y: y + ahead.y * along! + side.y * across!,
    })) as [Pose, Pose];
    graphics
      .fillStyle(color)
      .fillRect(
        Math.min(corners[0].x, corners[1].x),
        Math.min(corners[0].y, corners[1].y),
        Math.abs(corners[1].x - corners[0].x),
        Math.abs(corners[1].y - corners[0].y),
      );
  }

  /** A roof in the colour of the garage, with a dark door where the road ends. */
  private drawGarage(tile: Tile, color: CarColor): void {
    const g = this.roofs;
    const { main, shade } = PAINT[color];
    this.drawBlock(tile, -24, 50, 88, INK, g);
    this.drawBlock(tile, -18, 47, 82, WHITE, g);
    this.drawBlock(tile, -18, 15, 74, main, g);
    this.drawBlock(tile, 15, 43, 74, shade, g);
    this.drawBlock(tile, 12, 17, 74, WHITE, g);
  }

  private drawTunnel(tile: Tile): void {
    const g = this.roofs;
    const { x, y } = tileCenter(tile);
    const ahead = headingVector(tile.heading);
    g.fillStyle(0x5b7f4f).fillCircle(x - ahead.x * 10, y - ahead.y * 10, 45);
    g.fillStyle(0x77a266).fillCircle(x - ahead.x * 14, y - ahead.y * 14, 34);
    this.drawBlock(tile, 18, 32, 80, 0x8d8f8c, g);
    this.drawBlock(tile, 26, 32, ROAD_WIDTH, INK, g);
  }

  /** A round sign on the junction, with an arrow along the way cars will take. */
  private drawSign(tile: Tile, { heading }: Exit): void {
    const g = this.traffic;
    const { x, y } = tileCenter(tile);
    g.fillStyle(INK).fillCircle(x, y, SIGN_RADIUS + 4);
    g.fillStyle(WHITE).fillCircle(x, y, SIGN_RADIUS);

    // Through the middle rather than along the curve, which would hug the edge of the sign.
    const ahead = headingVector(tile.heading);
    const out = headingVector(heading);
    const neckX = x + out.x * 12;
    const neckY = y + out.y * 12;
    g.lineStyle(11, INK).lineBetween(x - ahead.x * 23, y - ahead.y * 23, x, y).lineBetween(x, y, neckX, neckY);
    g.fillStyle(INK).fillCircle(x, y, 5.5);
    g.fillTriangle(
      x + out.x * 31,
      y + out.y * 31,
      neckX - out.y * 17,
      neckY + out.x * 17,
      neckX + out.y * 17,
      neckY - out.x * 17,
    );
  }

  private drawCar({ x, y, angle }: Pose, color: CarColor): void {
    const g = this.traffic;
    const { main, shade } = PAINT[color];
    g.save();
    g.translateCanvas(x, y).rotateCanvas(angle);
    g.fillStyle(INK);
    for (const wheelX of [-18, 7]) g.fillRect(wheelX, -14, 11, 28);
    g.fillStyle(WHITE).fillRoundedRect(-22, -12.5, 44, 25, 7);
    g.fillStyle(main).fillRoundedRect(-20.5, -11, 41, 22, 6);
    g.fillStyle(GLASS).fillRoundedRect(-14, -8.5, 23, 17, 4);
    g.fillStyle(shade).fillRect(-9, -8.5, 12, 17);
    g.fillStyle(0xfff6c2).fillRect(17, -9, 3.5, 5).fillRect(17, 4, 3.5, 5);
    g.restore();
  }

  /** A tick or a cross above the garage, which pops up and then stays still. */
  private drawResult(tile: Tile, { correct, seconds }: Readonly<Arrival>): void {
    const g = this.results;
    const { x, y } = tileCenter(tile);
    const scale = Math.min(1, 0.4 + seconds * 5) * (seconds > ARRIVAL_SECONDS - 0.1 ? 0.8 : 1);
    g.save();
    g.translateCanvas(x, y).scaleCanvas(scale, scale);
    g.fillStyle(WHITE).fillCircle(0, 0, 33);
    g.fillStyle(correct ? SUCCESS : MISTAKE).fillCircle(0, 0, 29);
    g.lineStyle(8, WHITE);
    if (correct) {
      g.beginPath().moveTo(-14, 1).lineTo(-4, 12).lineTo(15, -10).strokePath();
    } else {
      g.lineBetween(-11, -11, 11, 11).lineBetween(-11, 11, 11, -11);
    }
    g.restore();
  }
}

/** A point placed from a pose: some distance ahead of it, and to its right. */
function offset({ x, y, angle }: Pose, ahead: number, right: number): { x: number; y: number } {
  return {
    x: x + Math.cos(angle) * ahead - Math.sin(angle) * right,
    y: y + Math.sin(angle) * ahead + Math.cos(angle) * right,
  };
}
