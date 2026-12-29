/**
 * The sounds of Bow and Arrow, made from oscillators and noise. Each effect
 * schedules its nodes and lets them end by themselves.
 */

export type SoundName = 'load' | 'draw' | 'shoot' | 'popRed' | 'popYellow' | 'popBubble' | 'won' | 'lost';

/** @param pitch Multiplies the frequencies that give the effect its note. */
type Effect = (context: BaseAudioContext, destination: AudioNode, start: number, pitch: number) => void;

export const SOUND_EFFECTS: Readonly<Record<SoundName, Effect>> = {
  /** The arrow knocks on the wood, then clicks onto the string. */
  load: (context, destination, start) => {
    tone(context, destination, { type: 'triangle', from: 420, to: 260, start, duration: 0.07, peak: 0.35 });
    noise(context, destination, { filter: 'bandpass', from: 1800, start, duration: 0.03, peak: 0.3 });
    const click = start + 0.08;
    tone(context, destination, { type: 'triangle', from: 900, to: 620, start: click, duration: 0.06, peak: 0.3 });
    noise(context, destination, { filter: 'bandpass', from: 3200, start: click, duration: 0.025, peak: 0.35 });
  },

  /** Wood under tension: a rising groan with creaks that get closer together. */
  draw: (context, destination, start) => {
    tone(context, destination, {
      type: 'triangle',
      from: 95,
      to: 190,
      start,
      duration: 0.5,
      peak: 0.22,
      attack: 0.3,
    });
    for (let creak = 0; creak < 8; creak += 1) {
      noise(context, destination, {
        filter: 'bandpass',
        from: 650 + creak * 90,
        start: start + 0.42 * Math.sqrt(creak / 8),
        duration: 0.03,
        peak: 0.3 + creak * 0.03,
        q: 5,
      });
    }
  },

  /** The string twangs and the arrow whooshes away. */
  shoot: (context, destination, start) => {
    tone(context, destination, { type: 'triangle', from: 310, to: 165, start, duration: 0.24, peak: 0.45 });
    tone(context, destination, { type: 'sawtooth', from: 620, to: 330, start, duration: 0.09, peak: 0.1 });
    noise(context, destination, {
      filter: 'bandpass',
      from: 2600,
      to: 700,
      start,
      duration: 0.26,
      peak: 0.5,
      attack: 0.03,
    });
  },

  popRed: (context, destination, start, pitch) => {
    noise(context, destination, { filter: 'highpass', from: 1200, start, duration: 0.035, peak: 0.4 });
    tone(context, destination, {
      type: 'sine',
      from: 760 * pitch,
      to: 300 * pitch,
      start,
      duration: 0.12,
      peak: 0.55,
    });
  },

  /** A dull pop followed by two falling, buzzing notes: that was a mistake. */
  popYellow: (context, destination, start) => {
    noise(context, destination, { filter: 'lowpass', from: 900, start, duration: 0.05, peak: 0.5 });
    const filter = context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1400;
    filter.connect(destination);
    tone(context, filter, { type: 'square', from: 247, start: start + 0.03, duration: 0.15, peak: 0.26 });
    tone(context, filter, { type: 'square', from: 175, to: 160, start: start + 0.17, duration: 0.28, peak: 0.28 });
  },

  /** A wet, rising blip, then the butterfly's wings fluttering away. */
  popBubble: (context, destination, start, pitch) => {
    tone(context, destination, {
      type: 'sine',
      from: 420 * pitch,
      to: 1150 * pitch,
      start,
      duration: 0.1,
      peak: 0.5,
    });
    for (let beat = 0; beat < 4; beat += 1) {
      noise(context, destination, {
        filter: 'bandpass',
        from: 2400 + beat * 300,
        start: start + 0.12 + beat * 0.055,
        duration: 0.035,
        peak: 0.2 - beat * 0.04,
        attack: 0.012,
      });
    }
  },

  won: (context, destination, start) => {
    // C major, going up, with the last note held.
    for (const [index, frequency] of [523.25, 659.25, 783.99, 1046.5].entries()) {
      const isLast = index === 3;
      const note = { start: start + index * 0.12, duration: isLast ? 0.7 : 0.25 };
      tone(context, destination, { ...note, type: 'triangle', from: frequency, peak: 0.38 });
      tone(context, destination, { ...note, type: 'sine', from: frequency * 2, peak: 0.1 });
    }
  },

  lost: (context, destination, start) => {
    // C minor, going down, with the last note sinking.
    for (const [index, frequency] of [392, 311.13, 261.63].entries()) {
      const isLast = index === 2;
      tone(context, destination, {
        type: 'triangle',
        from: frequency,
        to: isLast ? frequency * 0.94 : frequency,
        start: start + index * 0.2,
        duration: isLast ? 0.7 : 0.3,
        peak: 0.45,
      });
    }
  },
};

interface Envelope {
  readonly start: number;
  readonly duration: number;
  readonly peak: number;
  /** Seconds until the peak. The rest of the duration is the decay. */
  readonly attack?: number;
}

interface Tone extends Envelope {
  readonly type: OscillatorType;
  readonly from: number;
  readonly to?: number;
}

interface Noise extends Envelope {
  readonly filter: BiquadFilterType;
  readonly from: number;
  readonly to?: number;
  readonly q?: number;
}

function tone(context: BaseAudioContext, destination: AudioNode, options: Tone): void {
  const oscillator = context.createOscillator();
  oscillator.type = options.type;
  glide(oscillator.frequency, options);
  oscillator.connect(envelope(context, options)).connect(destination);
  oscillator.start(options.start);
  oscillator.stop(options.start + options.duration);
}

function noise(context: BaseAudioContext, destination: AudioNode, options: Noise): void {
  const buffer = context.createBuffer(1, Math.ceil(options.duration * context.sampleRate), context.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < samples.length; i += 1) samples[i] = Math.random() * 2 - 1;
  const source = context.createBufferSource();
  source.buffer = buffer;
  const filter = context.createBiquadFilter();
  filter.type = options.filter;
  filter.Q.value = options.q ?? 1;
  glide(filter.frequency, options);
  source.connect(filter).connect(envelope(context, options)).connect(destination);
  source.start(options.start);
}

function glide(frequency: AudioParam, { from, to = from, start, duration }: Tone | Noise): void {
  frequency.setValueAtTime(from, start);
  frequency.exponentialRampToValueAtTime(to, start + duration);
}

function envelope(context: BaseAudioContext, { start, duration, peak, attack = 0.002 }: Envelope): GainNode {
  const node = context.createGain();
  node.gain.setValueAtTime(0, start);
  node.gain.linearRampToValueAtTime(peak, start + attack);
  node.gain.exponentialRampToValueAtTime(0.001, start + duration);
  return node;
}
