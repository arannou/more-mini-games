import { Scene, type GameObjects } from 'phaser';
import {
  ARROW_LENGTH,
  ARROW_START_X,
  BALLOON_RADIUS_X,
  BALLOON_RADIUS_Y,
  BALLOON_TAIL,
  BUBBLE_RADIUS,
  WORLD_WIDTH,
  type Balloon,
  type BalloonColor,
  type Bubble,
  type LevelView,
} from './rules';

const RED = 0xe0313d;
const DARK_RED = 0xa81c28;
const BALLOON_COLORS: Record<BalloonColor, { readonly skin: number; readonly shade: number }> = {
  red: { skin: RED, shade: DARK_RED },
  yellow: { skin: 0xf9cf2f, shade: 0xa87400 },
};
/** The cross on balloons to avoid, so that they do not differ by colour alone. */
const CROSS = 0x33260a;
/** Butterflies take these colours in turn. None is close to the sky or the hills. */
const WING_COLORS = [
  { wing: 0xff8a1f, spot: 0xffe08a },
  { wing: 0xe83e9c, spot: 0xffc2e4 },
  { wing: 0x8b45d6, spot: 0xe0c4ff },
] as const;
const BUTTERFLY_DARK = 0x33203f;
const BUBBLE_EDGE = 0x3f86ad;
/** Distance in world units a butterfly travels up or down for each beat of its wings. */
const FLAP_DISTANCE = 32;
/** Segments on each side of a popped balloon. Enough for its waves to look smooth. */
const POPPED_STEPS = 24;
const WOOD = 0x8a5a2b;
const DARK_WOOD = 0x5d3a1a;
const SKIN = 0xf0c39a;
const TUNIC = 0x2f7d4f;
const DARK_TUNIC = 0x1f5a38;
const STEEL = 0x46525c;
const WHITE = 0xffffff;

const ARCHER_X = 58;
const GRIP_X = 122;
/** X of the bow string, and so of the arrow's tail, at rest and fully drawn. */
const STRING_REST_X = 101;
const STRING_DRAWN_X = ARROW_START_X - ARROW_LENGTH - 8;
const DRAW_ANIMATION_SECONDS = 0.15;

/** Draws the level. The rules live in the level itself; this scene only advances and shows it. */
export class LevelScene extends Scene {
  private background!: GameObjects.Graphics;
  private actors!: GameObjects.Graphics;
  private drawnWidth = 0;
  private drawnHeight = 0;
  private bowPull = 0;

  /**
   * @param advance Moves the game forward by some seconds, unless it is frozen.
   * @param getLevel Gives the level being played, which changes when another level starts.
   */
  constructor(
    private readonly advance: (seconds: number) => void,
    private readonly getLevel: () => LevelView,
  ) {
    super('level');
  }

  create(): void {
    this.background = this.add.graphics();
    this.actors = this.add.graphics();
    this.cameras.main.setOrigin(0, 0);
  }

  override update(_time: number, deltaMs: number): void {
    const seconds = deltaMs / 1000;
    this.advance(seconds);
    const level = this.getLevel();
    this.fitToCanvas(level.height);

    const pullStep = seconds / DRAW_ANIMATION_SECONDS;
    this.bowPull = level.bow === 'drawn' ? Math.min(1, this.bowPull + pullStep) : 0;

    this.actors.clear();
    for (const balloon of level.balloons) this.drawBalloon(balloon);
    level.bubbles.forEach((bubble, index) => this.drawBubble(bubble, index));
    this.drawArcher(level);
    for (const arrow of level.flyingArrows) this.drawArrow(arrow.x, arrow.y);
  }

  private fitToCanvas(worldHeight: number): void {
    const { width } = this.scale;
    if (width === this.drawnWidth && worldHeight === this.drawnHeight) return;
    this.drawnWidth = width;
    this.drawnHeight = worldHeight;
    this.cameras.main.setZoom(width / WORLD_WIDTH);
    this.drawBackground(worldHeight);
  }

  private drawBackground(height: number): void {
    const g = this.background.clear();
    g.fillGradientStyle(0x8ccbe8, 0x8ccbe8, 0xe3f4fa, 0xe3f4fa, 1).fillRect(0, 0, WORLD_WIDTH, height + 1);

    g.fillStyle(WHITE, 0.65);
    for (const [x, y, size] of [
      [290, 0.2, 1],
      [610, 0.38, 1.25],
      [850, 0.14, 0.8],
    ] as const) {
      g.fillEllipse(x, height * y, 120 * size, 30 * size);
      g.fillEllipse(x - 18 * size, height * y - 13 * size, 58 * size, 38 * size);
      g.fillEllipse(x + 24 * size, height * y - 9 * size, 46 * size, 28 * size);
    }

    g.fillStyle(0x9ccf95).fillEllipse(240, height + 20, 760, 210, 64);
    g.fillStyle(0x86c17f).fillEllipse(800, height + 25, 800, 260, 64);
    g.fillStyle(0x66ab5e).fillEllipse(430, height + 45, 1500, 150, 64);
  }

  private drawBalloon({ x, y, status, color }: Readonly<Balloon>): void {
    const g = this.actors;
    const { skin, shade } = BALLOON_COLORS[color];
    if (status === 'rising') {
      const bottom = y + BALLOON_RADIUS_Y;
      g.lineStyle(1.5, STEEL, 0.8);
      g.lineBetween(x, bottom + 4, x + 3, bottom + BALLOON_TAIL / 2);
      g.lineBetween(x + 3, bottom + BALLOON_TAIL / 2, x, bottom + BALLOON_TAIL);
      g.fillStyle(shade).fillTriangle(x, bottom - 2, x - 6, bottom + 6, x + 6, bottom + 6);
      g.fillStyle(shade).fillEllipse(x, y, BALLOON_RADIUS_X * 2, BALLOON_RADIUS_Y * 2);
      g.fillStyle(skin).fillEllipse(x - 1.5, y - 1.5, BALLOON_RADIUS_X * 2 - 5, BALLOON_RADIUS_Y * 2 - 5);
      g.fillStyle(WHITE, 0.55).fillEllipse(x - 8, y - 10, 8, 14);
      if (color === 'yellow') this.drawCross(x, y, 9, 11, 5);
    } else if (status === 'falling') {
      this.drawPoppedSkin(x, y, 0, shade);
      this.drawPoppedSkin(x, y, 1.75, skin);
      g.lineStyle(1.5, STEEL, 0.8);
      g.lineBetween(x, y + 16, x + 3, y + 21).lineBetween(x + 3, y + 21, x, y + 26);
      if (color === 'yellow') this.drawCross(x + 2.5, y - 14, 3.5, 4, 2);
    }
  }

  /** An empty balloon hanging straight down: a narrow, wavy strip that thins out towards its string. */
  private drawPoppedSkin(x: number, y: number, inset: number, color: number): void {
    const g = this.actors.fillStyle(color).beginPath();
    // Down the left side, then back up the right one.
    for (let index = 0; index <= 2 * POPPED_STEPS + 1; index += 1) {
      const side = index <= POPPED_STEPS ? -1 : 1;
      const down = (side < 0 ? index : 2 * POPPED_STEPS + 1 - index) / POPPED_STEPS;
      const middle = x + 3.5 * Math.sin(down * 5 * Math.PI) * (1 - down / 2);
      const halfWidth = 7.5 * Math.sqrt(Math.min(1, down * 6)) * (1 - 0.75 * down);
      g.lineTo(middle + side * Math.max(0, halfWidth - inset), y + inset - 26 + down * (43 - 2 * inset));
    }
    g.closePath().fillPath();
  }

  private drawBubble({ x, y, status }: Readonly<Bubble>, index: number): void {
    if (status === 'gone') return;
    const g = this.actors;
    if (status === 'bouncing') g.fillStyle(WHITE, 0.35).fillCircle(x, y, BUBBLE_RADIUS);
    this.drawButterfly(x, y, index);
    if (status !== 'bouncing') return;
    g.lineStyle(1.5, BUBBLE_EDGE, 0.9).strokeCircle(x, y, BUBBLE_RADIUS - 0.75);
    g.lineStyle(1.5, WHITE, 0.8).strokeCircle(x, y, BUBBLE_RADIUS - 2.25);
    g.fillStyle(WHITE, 0.85).fillEllipse(x - 11, y - 13, 9, 6);
    g.fillStyle(WHITE, 0.6).fillCircle(x + 13, y + 12, 2);
  }

  private drawButterfly(x: number, y: number, index: number): void {
    const g = this.actors;
    const { wing, spot } = WING_COLORS[index % WING_COLORS.length]!;
    // The wings follow the height rather than a clock, so they stop whenever the game does.
    const open = 0.7 + 0.3 * Math.sin((y / FLAP_DISTANCE) * 2 * Math.PI);
    for (const side of [-1, 1]) {
      const upperX = x + side * 9 * open;
      const lowerX = x + side * 7 * open;
      g.fillStyle(BUTTERFLY_DARK);
      g.fillEllipse(upperX, y - 5, 18 * open, 18).fillEllipse(lowerX, y + 8, 14 * open, 14);
      g.fillStyle(wing);
      g.fillEllipse(upperX, y - 5, 18 * open - 3, 15).fillEllipse(lowerX, y + 8, 14 * open - 3, 11);
      g.fillStyle(spot).fillEllipse(upperX + side * 2 * open, y - 6, 6 * open, 6);
      g.lineStyle(1.5, BUTTERFLY_DARK).lineBetween(x, y - 9, x + side * 5, y - 17);
    }
    g.fillStyle(BUTTERFLY_DARK).fillEllipse(x, y + 1, 5, 22);
  }

  private drawCross(x: number, y: number, halfWidth: number, halfHeight: number, thickness: number): void {
    this.actors
      .lineStyle(thickness, CROSS)
      .lineBetween(x - halfWidth, y - halfHeight, x + halfWidth, y + halfHeight)
      .lineBetween(x - halfWidth, y + halfHeight, x + halfWidth, y - halfHeight);
  }

  private drawArcher({ archerY: y, bow }: LevelView): void {
    const g = this.actors;
    const x = ARCHER_X;
    const stringX = STRING_REST_X + (STRING_DRAWN_X - STRING_REST_X) * this.bowPull;
    const handX = bow === 'empty' ? 78 : stringX;
    const handY = bow === 'empty' ? y + 16 : y;

    // Platform.
    g.fillStyle(DARK_WOOD).fillRect(x - 40, y + 54, 84, 8);
    g.fillStyle(WOOD).fillRect(x - 40, y + 54, 84, 4);

    // Quiver, legs and boots.
    g.lineStyle(11, DARK_WOOD).lineBetween(x - 20, y - 14, x - 11, y + 18);
    g.lineStyle(2, WHITE).lineBetween(x - 25, y - 26, x - 21, y - 14).lineBetween(x - 19, y - 27, x - 18, y - 14);
    g.lineStyle(10, 0x6b5842).lineBetween(x - 5, y + 24, x - 10, y + 48).lineBetween(x + 5, y + 24, x + 12, y + 48);
    g.fillStyle(DARK_WOOD).fillRect(x - 16, y + 46, 15, 8).fillRect(x + 6, y + 46, 16, 8);

    // Tunic and belt.
    g.fillStyle(TUNIC).fillRoundedRect(x - 14, y - 13, 28, 32, 8);
    g.fillStyle(TUNIC).fillTriangle(x - 13, y + 8, x + 13, y + 8, x - 18, y + 31);
    g.fillTriangle(x + 13, y + 8, x + 18, y + 31, x - 18, y + 31);
    g.fillStyle(DARK_WOOD).fillRect(x - 14, y + 13, 28, 5);

    // Head, hat and feather.
    g.fillStyle(SKIN).fillCircle(x + 3, y - 27, 13);
    g.fillStyle(0x2b2118).fillCircle(x + 9, y - 28, 1.8);
    g.fillStyle(DARK_TUNIC).fillTriangle(x - 16, y - 31, x + 24, y - 33, x - 4, y - 51);
    g.lineStyle(3, RED).lineBetween(x - 4, y - 37, x - 19, y - 51);

    // Far arm holding the bow.
    g.lineStyle(8, DARK_TUNIC).lineBetween(x + 8, y - 5, x + 40, y - 1);
    g.lineStyle(6, SKIN).lineBetween(x + 38, y - 1, GRIP_X - 2, y);

    // Bow and string.
    const bowRadius = 58;
    const bowAngle = 0.86;
    const tipX = GRIP_X - bowRadius + bowRadius * Math.cos(bowAngle);
    const tipOffset = bowRadius * Math.sin(bowAngle);
    g.lineStyle(1.5, WHITE);
    g.lineBetween(tipX, y - tipOffset, bow === 'empty' ? tipX : stringX, y);
    g.lineBetween(tipX, y + tipOffset, bow === 'empty' ? tipX : stringX, y);
    g.lineStyle(6, DARK_WOOD).beginPath();
    g.arc(GRIP_X - bowRadius, y, bowRadius, -bowAngle, bowAngle).strokePath();
    if (bow !== 'empty') this.drawArrow(stringX + ARROW_LENGTH, y);
    g.fillStyle(SKIN).fillCircle(GRIP_X, y, 5);

    // Near arm pulling the string.
    const elbowX = bow === 'empty' ? x + 2 : Math.min(x + 12, handX - 22);
    const elbowY = bow === 'empty' ? y + 12 : y + 5;
    g.lineStyle(9, TUNIC).lineBetween(x - 4, y - 5, elbowX, elbowY);
    g.fillStyle(TUNIC).fillCircle(elbowX, elbowY, 4.5);
    g.lineStyle(6, SKIN).lineBetween(elbowX, elbowY, handX, handY);
    g.fillStyle(SKIN).fillCircle(handX, handY, 5);
  }

  private drawArrow(tipX: number, y: number): void {
    const g = this.actors;
    const tailX = tipX - ARROW_LENGTH;
    g.lineStyle(3.5, DARK_WOOD).lineBetween(tailX, y, tipX - 8, y);
    g.fillStyle(STEEL).fillTriangle(tipX, y, tipX - 14, y - 6, tipX - 14, y + 6);
    g.fillStyle(WHITE).fillTriangle(tailX - 3, y - 6, tailX + 14, y, tailX - 3, y + 6);
  }
}
