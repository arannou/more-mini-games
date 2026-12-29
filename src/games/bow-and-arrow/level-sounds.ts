import type { SoundName } from './sound-effects';
import type { Balloon, BalloonColor, LevelView } from './rules';

/** What must be remembered of a level to hear what changes next. */
export interface LevelSnapshot {
  readonly bow: LevelView['bow'];
  readonly phase: LevelView['phase'];
  readonly arrowsLeft: number;
  /** Whether each balloon has been popped. */
  readonly popped: readonly boolean[];
}

const POP_SOUNDS: Readonly<Record<BalloonColor, SoundName>> = { red: 'popRed', yellow: 'popYellow' };

/** Copies what matters, because the level itself changes as it is played. */
export function takeSnapshot({ bow, phase, arrowsLeft, balloons }: LevelView): LevelSnapshot {
  return { bow, phase, arrowsLeft, popped: balloons.map(isPopped) };
}

/** The sounds of everything that happened in a level since a snapshot, in order. */
export function soundsSince(before: LevelSnapshot, level: LevelView): SoundName[] {
  const sounds: SoundName[] = [];
  const hasShot = level.arrowsLeft < before.arrowsLeft;
  if (hasShot) sounds.push('shoot');
  // After a shot, any arrow on the bow is a new one.
  const previousBow = hasShot ? 'empty' : before.bow;
  if (level.bow === 'loaded' && previousBow === 'empty') sounds.push('load');
  if (level.bow === 'drawn' && previousBow !== 'drawn') sounds.push('draw');
  level.balloons.forEach((balloon, index) => {
    if (isPopped(balloon) && !before.popped[index]) sounds.push(POP_SOUNDS[balloon.color]);
  });
  if (level.phase !== 'playing' && before.phase === 'playing') sounds.push(level.phase);
  return sounds;
}

function isPopped({ status }: Readonly<Balloon>): boolean {
  return status === 'falling' || status === 'gone';
}
