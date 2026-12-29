import { afterEach, describe, expect, it, vi } from 'vitest';
import { createSoundOutput, outputGain } from './sound-output';

afterEach(() => vi.restoreAllMocks());

describe('outputGain', () => {
  it('goes from silence to full gain', () => {
    expect(outputGain({ muted: false, volume: 0 })).toBe(0);
    expect(outputGain({ muted: false, volume: 100 })).toBe(1);
    expect(outputGain({ muted: false, volume: 40 })).toBeLessThan(outputGain({ muted: false, volume: 60 }));
  });

  it('is zero when muted, whatever the volume', () => {
    expect(outputGain({ muted: true, volume: 100 })).toBe(0);
  });
});

describe('createSoundOutput', () => {
  it.each([
    { muted: true, volume: 100 },
    { muted: false, volume: 0 },
  ])('does not touch the audio system with %j', (settings) => {
    const createContext = vi.fn<() => AudioContext>();
    const synth = vi.fn();
    const output = createSoundOutput(settings, createContext);
    output.unlock();
    output.play(synth).stop();
    output.destroy();
    expect(createContext).not.toHaveBeenCalled();
    expect(synth).not.toHaveBeenCalled();
  });

  it('stays silent and reports once when audio is not available', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const createContext = vi.fn<() => AudioContext>(() => {
      throw new ReferenceError('AudioContext is not defined');
    });
    for (let game = 0; game < 2; game += 1) {
      const output = createSoundOutput({ muted: false, volume: 50 }, createContext);
      output.unlock();
      output.play(vi.fn()).stop();
      output.silence();
      output.suspend();
      output.destroy();
    }
    expect(createContext).toHaveBeenCalledTimes(2);
    expect(warn).toHaveBeenCalledTimes(1);
  });
});
