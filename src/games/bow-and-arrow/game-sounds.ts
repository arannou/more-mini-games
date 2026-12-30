import { createSoundOutput, followPage, type Voice } from '../../audio/sound-output';
import type { SoundSettings } from '../types';
import { soundsSince, takeSnapshot, type LevelSnapshot } from './level-sounds';
import type { LevelView } from './rules';
import { SOUND_EFFECTS, type SoundName } from './sound-effects';

export interface GameSounds {
  /**
   * Plays what happened since the last call. Call it on every frame.
   * @param isInterrupted Whether a dialog covers the game. A level's last sounds still play under its result.
   */
  update(level: LevelView, isInterrupted: boolean): void;
  destroy(): void;
}

/** Balloons or bubbles popped in the same frame are heard one after the other. */
const POP_INTERVAL_SECONDS = 0.045;
/** Pops of targets closer than this climb the scale together. */
const STREAK_MS = 500;
/** Semitones above the first pop: a pentatonic scale, pleasant in any combination. */
const STREAK_SCALE = [0, 2, 4, 7, 9, 12];

export function createGameSounds(settings: SoundSettings, signal: AbortSignal): GameSounds {
  const output = createSoundOutput(settings);
  output.unlock();
  followPage(output, signal);

  let currentLevel: LevelView | undefined;
  let snapshot: LevelSnapshot | undefined;
  let drawing: Voice | undefined;
  let isSilenced = false;
  let streak = 0;
  let lastPopTime = -Infinity;

  function streakPitch(): number {
    const now = performance.now();
    streak = now - lastPopTime > STREAK_MS ? 0 : streak + 1;
    lastPopTime = now;
    return 2 ** ((STREAK_SCALE[Math.min(streak, STREAK_SCALE.length - 1)] ?? 0) / 12);
  }

  function play(name: SoundName, delay: number): Voice {
    const pitch = name === 'popRed' || name === 'popBubble' ? streakPitch() : 1;
    return output.play((context, destination, start) =>
      SOUND_EFFECTS[name](context, destination, start + delay, pitch),
    );
  }

  return {
    update: (level, isInterrupted) => {
      const sounds = snapshot && level === currentLevel ? soundsSince(snapshot, level) : [];
      currentLevel = level;
      snapshot = takeSnapshot(level);

      if (isInterrupted && level.phase === 'playing') {
        if (!isSilenced) output.silence();
        isSilenced = true;
        return;
      }
      isSilenced = false;

      if (level.bow !== 'drawn') {
        drawing?.stop();
        drawing = undefined;
      }
      let pops = 0;
      for (const name of sounds) {
        const isPop = name === 'popRed' || name === 'popYellow' || name === 'popBubble';
        const voice = play(name, isPop ? pops * POP_INTERVAL_SECONDS : 0);
        if (isPop) pops += 1;
        if (name === 'draw') drawing = voice;
      }
    },
    destroy: () => output.destroy(),
  };
}
