import { Scene, type GameObjects } from 'phaser';
import {
  SHELL_RADIUS,
  TERRAIN_STEP,
  WORLD_WIDTH,
  cannonCenter,
  muzzle,
  type CannonView,
  type Explosion,
  type MatchView,
  type Player,
  type Point,
  type Terrain,
} from './rules';
import { PLAYER_NAMES } from './view';

const PLAYERS = ['red', 'green'] as const;
const PLAYER_COLORS: Record<Player, { readonly paint: number; readonly shade: number }> = {
  red: { paint: 0xd93636, shade: 0x8e1b1b },
  green: { paint: 0x2fa84a, shade: 0x14561f },
};
const INK = 0x17303f;
const WHITE = 0xffffff;
const GRASS = 0x66ab5e;
const GRASS_EDGE = 0x3f7f3c;
const WOOD = 0xc08a52;
const DARK_WOOD = 0x5d3a1a;
const STONE = 0x8b949b;
const DARK_STONE = 0x565f66;
const FLAME = 0xf2681c;
const FLAME_CORE = 0xffd34d;

const GROUND_BLAST_RADIUS = 26;
const CANNON_BLAST_RADIUS = 62;
const BLAST_SECONDS = 0.6;
/** Distance between the dots that show the path of a shell. */
const TRAIL_SPACING = 14;
/** Height of a name above the ground its cannon stands on. */
const LABEL_HEIGHT = 74;

/** Draws the match. The rules live in the match itself; this scene only advances and shows it. */
export class MatchScene extends Scene {
  private background!: GameObjects.Graphics;
  private actors!: GameObjects.Graphics;
  private labels!: Record<Player, GameObjects.Text>;
  private drawnTerrain: Terrain | undefined;
  private drawnWidth = 0;
  private height = 0;
  private trail: Point[] = [];

  /**
   * @param advance Moves the game forward by some seconds, unless it is paused.
   * @param getMatch Gives the match being played, which changes when another one starts.
   * @param getHeight Gives the height of the view in world units, which follows the screen.
   */
  constructor(
    private readonly advance: (seconds: number) => void,
    private readonly getMatch: () => MatchView,
    private readonly getHeight: () => number,
  ) {
    super('match');
  }

  create(): void {
    this.background = this.add.graphics();
    this.actors = this.add.graphics();
    this.labels = { red: this.createLabel('red'), green: this.createLabel('green') };
    this.cameras.main.setOrigin(0, 0);
  }

  override update(time: number, deltaMs: number): void {
    this.advance(deltaMs / 1000);
    const match = this.getMatch();
    this.fitToCanvas(match);
    this.followShell(match);

    this.actors.clear();
    for (const player of PLAYERS) {
      const cannon = match.cannons[player];
      if (match.destroyed === player) this.drawRubble(cannon, player, time / 1000);
      else this.drawCannon(cannon, player);
      if (match.phase === 'aiming' && match.active === player) this.drawTurnMarker(cannon, time / 1000);
    }
    this.drawTrail();
    if (match.shell) this.drawShell(match.shell);
    if (match.explosion) this.drawExplosion(match.explosion, match.destroyed !== undefined);
  }

  /** The rules measure heights from the bottom of the ground, and the screen from its top. */
  private toScreen(y: number): number {
    return this.height - y;
  }

  private createLabel(player: Player): GameObjects.Text {
    const style = { fontFamily: 'system-ui, sans-serif', fontSize: '17px', fontStyle: 'bold', color: '#17303f' };
    return this.add.text(0, 0, PLAYER_NAMES[player], style).setOrigin(0.5, 0.5);
  }

  private fitToCanvas({ terrain, cannons }: MatchView): void {
    const { width } = this.scale;
    const height = this.getHeight();
    if (width === this.drawnWidth && height === this.height && terrain === this.drawnTerrain) return;
    this.drawnWidth = width;
    this.height = height;
    this.drawnTerrain = terrain;
    const zoom = width / WORLD_WIDTH;
    this.cameras.main.setZoom(zoom);
    for (const player of PLAYERS) {
      const { x, ground } = cannons[player];
      this.labels[player].setPosition(x, this.toScreen(ground + LABEL_HEIGHT)).setResolution(Math.max(1, zoom));
    }
    this.drawBackground(terrain);
  }

  private drawBackground(terrain: Terrain): void {
    const { height } = this;
    const g = this.background.clear();
    g.fillGradientStyle(0x8ccbe8, 0x8ccbe8, 0xe3f4fa, 0xe3f4fa, 1).fillRect(0, 0, WORLD_WIDTH, height + 1);
    g.fillStyle(0xffe27a).fillCircle(500, height * 0.14, 20);
    g.fillStyle(WHITE, 0.65);
    for (const [x, y, size] of [
      [250, 0.12, 1],
      [690, 0.2, 1.15],
    ] as const) {
      g.fillEllipse(x, height * y, 120 * size, 26 * size);
      g.fillEllipse(x - 18 * size, height * y - 11 * size, 58 * size, 32 * size);
      g.fillEllipse(x + 24 * size, height * y - 8 * size, 46 * size, 24 * size);
    }

    g.fillStyle(GRASS).beginPath().moveTo(0, height + 1);
    terrain.heights.forEach((ground, index) => g.lineTo(index * TERRAIN_STEP, this.toScreen(ground)));
    g.lineTo(WORLD_WIDTH, height + 1).closePath().fillPath();
    g.lineStyle(4, GRASS_EDGE).beginPath();
    terrain.heights.forEach((ground, index) => {
      // Lowered by half its thickness, so that its top is where shells stop.
      const y = this.toScreen(ground) + 2;
      if (index === 0) g.moveTo(0, y);
      else g.lineTo(index * TERRAIN_STEP, y);
    });
    g.strokePath();
  }

  /** Remembers the path of the current shot, until the next turn. */
  private followShell({ phase, shell }: MatchView): void {
    if (phase === 'aiming') this.trail = [];
    if (!shell) return;
    const last = this.trail.at(-1);
    if (!last || Math.hypot(shell.x - last.x, shell.y - last.y) >= TRAIL_SPACING) {
      this.trail.push({ x: shell.x, y: shell.y });
    }
  }

  private drawCannon(cannon: CannonView, player: Player): void {
    const g = this.actors;
    const { x, facing } = cannon;
    const { paint, shade } = PLAYER_COLORS[player];
    const ground = this.toScreen(cannon.ground);
    const center = cannonCenter(cannon);
    const end = muzzle(cannon);
    const axisY = this.toScreen(center.y);
    /** Point along the barrel: 0 is the middle of the cannon, 1 the muzzle. */
    const along = (share: number): [number, number] => [
      center.x + (end.x - center.x) * share,
      this.toScreen(center.y + (end.y - center.y) * share),
    ];

    g.lineStyle(16, shade).lineBetween(...along(-0.3), ...along(1));
    g.lineStyle(10, paint).lineBetween(...along(-0.3), ...along(0.94));
    g.lineStyle(20, shade).lineBetween(...along(0.84), ...along(1));
    g.fillStyle(shade).fillCircle(...along(-0.3), 9);

    g.fillStyle(shade).fillTriangle(x - facing * 24, ground, x + facing * 16, ground, x, axisY - 6);
    g.fillStyle(DARK_WOOD).fillCircle(x, ground - 12, 12);
    g.fillStyle(WOOD).fillCircle(x, ground - 12, 8.5);
    g.lineStyle(2, DARK_WOOD).lineBetween(x - 8, ground - 12, x + 8, ground - 12);
    g.lineBetween(x, ground - 20, x, ground - 4);
    g.fillStyle(DARK_WOOD).fillCircle(x, ground - 12, 3);
  }

  private drawTurnMarker({ x, ground }: CannonView, seconds: number): void {
    const y = this.toScreen(ground + LABEL_HEIGHT) - 13 - 3 * Math.abs(Math.sin(seconds * 3));
    this.actors.fillStyle(INK).fillTriangle(x - 9, y - 11, x + 9, y - 11, x, y);
  }

  /** A burning heap of stones with a tattered flag, as in the original game. */
  private drawRubble({ x, ground }: CannonView, player: Player, seconds: number): void {
    const g = this.actors;
    const base = this.toScreen(ground);
    const { paint, shade } = PLAYER_COLORS[player];

    g.lineStyle(3, DARK_WOOD).lineBetween(x + 4, base, x + 1, base - 52);
    g.fillStyle(paint);
    g.fillTriangle(x + 1, base - 52, x + 24, base - 47, x + 2, base - 42);
    g.fillTriangle(x + 2, base - 45, x + 17, base - 36, x + 2, base - 34);

    for (const [offset, size] of [
      [-26, 7],
      [27, 6],
      [-14, 10],
      [15, 10],
      [0, 13],
    ] as const) {
      g.fillStyle(DARK_STONE).fillCircle(x + offset, base - size * 0.6, size);
      g.fillStyle(STONE).fillCircle(x + offset - 1.5, base - size * 0.6 - 1.5, size - 2.5);
    }
    g.lineStyle(9, shade).lineBetween(x - 20, base - 7, x + 2, base - 15);

    [-22, -6, 10, 23].forEach((offset, index) => {
      const size = 15 + 4 * Math.sin(seconds * 9 + index * 2.1);
      this.drawFlame(x + offset, base - 5 - (index % 2) * 7, size);
    });
  }

  private drawFlame(x: number, y: number, size: number): void {
    const g = this.actors;
    for (const [color, scale] of [
      [FLAME, 1],
      [FLAME_CORE, 0.55],
    ] as const) {
      const radius = size * 0.38 * scale;
      g.fillStyle(color).fillCircle(x, y - radius, radius);
      g.fillTriangle(x - radius, y - radius * 1.2, x + radius, y - radius * 1.2, x, y - size * 1.5 * scale);
    }
  }

  private drawTrail(): void {
    this.actors.fillStyle(INK, 0.45);
    for (const { x, y } of this.trail) this.actors.fillCircle(x, this.toScreen(y), 1.8);
  }

  private drawShell({ x, y }: Point): void {
    const g = this.actors;
    const screenY = this.toScreen(y);
    if (screenY > -SHELL_RADIUS) {
      g.fillStyle(INK).fillCircle(x, screenY, SHELL_RADIUS);
      return;
    }
    // Above the view: an arrow at the top edge shows where it is.
    g.fillStyle(INK).fillTriangle(x - 9, 17, x + 9, 17, x, 4);
  }

  private drawExplosion({ x, y, age }: Explosion, hitCannon: boolean): void {
    if (age >= BLAST_SECONDS) return;
    const g = this.actors;
    const progress = age / BLAST_SECONDS;
    const radius = (hitCannon ? CANNON_BLAST_RADIUS : GROUND_BLAST_RADIUS) * Math.sqrt(progress);
    const fade = 1 - progress ** 2;
    const screenY = this.toScreen(y);
    g.fillStyle(FLAME, fade).fillCircle(x, screenY, radius);
    g.fillStyle(FLAME_CORE, fade).fillCircle(x, screenY, radius * 0.68);
    g.fillStyle(WHITE, fade).fillCircle(x, screenY, radius * 0.34);
  }
}
