import { createSoundOutput, type SoundOutput, type Synth } from '../audio/sound-output';
import type { SoundSettings } from '../games/types';

/** How long the audio system is kept after a sample, ready for the next one. */
const IDLE_MS = 1500;

let output: SoundOutput | undefined;
let idleTimer = 0;

/** A short, neutral note, about as loud as a game's sounds. */
const note: Synth = (context, destination, start) => {
  const oscillator = context.createOscillator();
  const envelope = context.createGain();
  oscillator.type = 'triangle';
  oscillator.frequency.value = 660;
  envelope.gain.setValueAtTime(0, start);
  envelope.gain.linearRampToValueAtTime(0.4, start + 0.01);
  envelope.gain.exponentialRampToValueAtTime(0.001, start + 0.25);
  oscillator.connect(envelope).connect(destination);
  oscillator.start(start);
  oscillator.stop(start + 0.26);
};

/** Lets the player judge the volume. Call it from a user gesture. */
export function playVolumeSample(settings: SoundSettings): void {
  output ??= createSoundOutput(settings);
  output.setSettings(settings);
  output.silence();
  output.play(note);
  window.clearTimeout(idleTimer);
  idleTimer = window.setTimeout(() => {
    output?.destroy();
    output = undefined;
  }, IDLE_MS);
}
