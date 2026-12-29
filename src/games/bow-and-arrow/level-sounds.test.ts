import { describe, expect, it } from 'vitest';
import { soundsSince, takeSnapshot } from './level-sounds';
import type { SoundName } from './sound-effects';
import { ARROW_COUNT, ARROW_SPEED, ARROW_START_X, Level } from './rules';

const HEIGHT = 540;

/** The sounds of whatever the action does to the level. */
function soundsOf(level: Level, action: () => void): SoundName[] {
  const before = takeSnapshot(level);
  action();
  return soundsSince(before, level);
}

function shoot(level: Level): void {
  level.load();
  level.draw();
  level.release();
}

/** Plays until the level ends and returns every sound heard frame after frame. */
function playToEnd(level: Level): SoundName[] {
  const sounds: SoundName[] = [];
  for (let frame = 0; frame < 6000 && level.phase === 'playing'; frame += 1) {
    sounds.push(...soundsOf(level, () => level.update(1 / 60)));
  }
  return sounds;
}

describe('soundsSince', () => {
  it('gives each use of the bow its sound', () => {
    const level = new Level(HEIGHT);
    expect(soundsOf(level, () => level.load())).toEqual(['load']);
    expect(soundsOf(level, () => level.draw())).toEqual(['draw']);
    expect(soundsOf(level, () => level.release())).toEqual(['shoot']);
  });

  it('is silent when nothing happens or an action is refused', () => {
    const level = new Level(HEIGHT);
    expect(soundsOf(level, () => level.draw())).toEqual([]);
    level.load();
    expect(soundsOf(level, () => level.load())).toEqual([]);
    expect(soundsOf(level, () => level.update(0.01))).toEqual([]);
  });

  it('is silent when the draw is cancelled', () => {
    const level = new Level(HEIGHT);
    level.load();
    level.draw();
    expect(soundsOf(level, () => level.cancelDraw())).toEqual([]);
  });

  it('hears a shot and the next arrow between two frames', () => {
    const level = new Level(HEIGHT);
    level.load();
    level.draw();
    const sounds = soundsOf(level, () => {
      level.release();
      level.load();
    });
    expect(sounds).toEqual(['shoot', 'load']);
  });

  it('gives every popped balloon the sound of its colour, once', () => {
    const level = new Level(HEIGHT, 2);
    const reds = level.balloons.filter(({ color }) => color === 'red');
    const yellow = level.balloons.find(({ color }) => color === 'yellow');
    const sounds = soundsOf(level, () => {
      for (const balloon of [...reds.slice(0, 2), yellow]) if (balloon) balloon.status = 'falling';
    });
    expect([...sounds].sort()).toEqual(['popRed', 'popRed', 'popYellow']);
    expect(
      soundsOf(level, () => {
        for (const balloon of level.balloons) if (balloon.status === 'falling') balloon.status = 'gone';
      }),
    ).toEqual([]);
  });

  it('gives every popped bubble its sound, once', () => {
    const level = new Level(HEIGHT, 3, 0, () => 0.5);
    level.bubbles.forEach((bubble, index) => {
      bubble.status = index < 2 ? 'bouncing' : 'gone';
    });
    level.flyingArrows.push({ x: ARROW_START_X, y: HEIGHT / 2 });
    expect(playToEnd(level)).toEqual(['popBubble', 'popBubble', 'won']);
  });

  it('ends a won level with the winning sound', () => {
    const level = new Level(HEIGHT);
    // Each balloon rises to the height of the arrow just as it arrives.
    for (const balloon of level.balloons) {
      balloon.y = level.archerY + ((balloon.x - ARROW_START_X) / ARROW_SPEED) * balloon.speed;
    }
    shoot(level);
    const sounds = playToEnd(level);
    expect(sounds).toEqual([...Array.from({ length: 15 }, () => 'popRed'), 'won']);
  });

  it('ends a lost level with the losing sound', () => {
    const level = new Level(HEIGHT);
    level.archerY = HEIGHT;
    for (let arrow = 0; arrow < ARROW_COUNT; arrow += 1) shoot(level);
    expect(playToEnd(level)).toEqual(['lost']);
  });
});
