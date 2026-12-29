import type { SoundSettings } from '../games/types';

/** Schedules the nodes of one sound, from `start` in the context's time. They must end by themselves. */
export type Synth = (context: BaseAudioContext, destination: AudioNode, start: number) => void;

/** A sound being played. */
export interface Voice {
  /** Fades the sound out at once. Does nothing if it has ended. */
  stop(): void;
}

/** Plays synthesised sounds. Never throws: without audio, everything stays silent. */
export interface SoundOutput {
  setSettings(settings: SoundSettings): void;
  play(synth: Synth): Voice;
  /** Fades out every sound. */
  silence(): void;
  /** Cuts every sound and frees the audio hardware until `unlock`. */
  suspend(): void;
  /** Makes sound possible. Browsers may only allow it while handling a user gesture. */
  unlock(): void;
  /** Releases the audio context for good. */
  destroy(): void;
}

/** A sound that could not start within this time is out of date. */
const MAX_LATENESS_MS = 250;
/** Time constant of fades, short enough to feel immediate and long enough not to click. */
const FADE_SECONDS = 0.01;

const SILENT_VOICE: Voice = { stop: () => {} };

let problemReported = false;

function reportProblem(error: unknown): void {
  if (problemReported) return;
  problemReported = true;
  console.warn('Sound is not available', error);
}

/** Loudness is perceived on a curve, so the middle of the slider needs much less than half the gain. */
export function outputGain({ muted, volume }: SoundSettings): number {
  return muted ? 0 : (volume / 100) ** 2;
}

/** Sounds go through a limiter, so that many at once do not distort, then through the volume. */
export function createMixer(context: BaseAudioContext): { input: AudioNode; volume: GainNode } {
  const limiter = context.createDynamicsCompressor();
  limiter.threshold.value = -12;
  limiter.knee.value = 6;
  limiter.ratio.value = 20;
  limiter.attack.value = 0.001;
  limiter.release.value = 0.12;
  const volume = context.createGain();
  limiter.connect(volume).connect(context.destination);
  return { input: limiter, volume };
}

export function createSoundOutput(
  initialSettings: SoundSettings,
  createContext: () => AudioContext = () => new AudioContext(),
): SoundOutput {
  interface Graph {
    readonly context: AudioContext;
    readonly input: AudioNode;
    readonly volume: GainNode;
    /** Carries every current sound. Replaced to stop them all. */
    bus: GainNode;
  }

  let settings = initialSettings;
  let graph: Graph | undefined;
  /** Destroyed, or audio does not work here. */
  let unusable = false;

  function attempt(action: () => void): void {
    try {
      action();
    } catch (error) {
      reportProblem(error);
    }
  }

  function addBus(context: AudioContext, input: AudioNode): GainNode {
    const bus = context.createGain();
    bus.connect(input);
    return bus;
  }

  /** The audio graph, created when first needed. Nothing is created while muted. */
  function getGraph(): Graph | undefined {
    if (graph || unusable || outputGain(settings) === 0) return graph;
    let context: AudioContext | undefined;
    try {
      context = createContext();
      const { input, volume } = createMixer(context);
      volume.gain.value = outputGain(settings);
      graph = { context, input, volume, bus: addBus(context, input) };
    } catch (error) {
      unusable = true;
      reportProblem(error);
      context?.close().catch(reportProblem);
    }
    return graph;
  }

  /** Also leaves the "interrupted" state of iOS, for example after a phone call. */
  function resume({ context }: Graph): Promise<void> {
    return context.state === 'running' ? Promise.resolve() : context.resume();
  }

  function fadeOut(context: AudioContext, { gain }: GainNode): void {
    gain.setTargetAtTime(0, context.currentTime, FADE_SECONDS);
  }

  function play(synth: Synth): Voice {
    const current = getGraph();
    if (!current || outputGain(settings) === 0) return SILENT_VOICE;
    const { context, bus } = current;
    try {
      const voice = context.createGain();
      voice.connect(bus);
      if (context.state === 'running') {
        synth(context, voice, context.currentTime);
      } else {
        // Time stands still until the context runs: sounds scheduled now would pile up.
        const askedAt = performance.now();
        resume(current)
          .then(() => {
            if (context.state !== 'running' || performance.now() - askedAt > MAX_LATENESS_MS) return;
            synth(context, voice, context.currentTime);
          })
          .catch(reportProblem);
      }
      return { stop: () => attempt(() => fadeOut(context, voice)) };
    } catch (error) {
      reportProblem(error);
      return SILENT_VOICE;
    }
  }

  return {
    play,
    setSettings: (newSettings) => {
      settings = newSettings;
      if (graph) graph.volume.gain.value = outputGain(settings);
    },
    silence: () => {
      attempt(() => {
        if (!graph) return;
        fadeOut(graph.context, graph.bus);
        graph.bus = addBus(graph.context, graph.input);
      });
    },
    suspend: () => {
      attempt(() => {
        if (!graph) return;
        // A fade would stop halfway and be heard on return.
        graph.bus.disconnect();
        graph.bus = addBus(graph.context, graph.input);
        graph.context.suspend().catch(reportProblem);
      });
    },
    unlock: () => {
      attempt(() => {
        const current = getGraph();
        if (current) resume(current).catch(reportProblem);
      });
    },
    destroy: () => {
      const closing = graph;
      unusable = true;
      graph = undefined;
      attempt(() => {
        closing?.context.close().catch(reportProblem);
      });
    },
  };
}

/** Unlocks the output on user gestures, and suspends it while the page is hidden. */
export function followPage(output: SoundOutput, signal: AbortSignal): void {
  // Browsers disagree on which of these count as a user gesture.
  for (const type of ['pointerdown', 'pointerup', 'touchend', 'keydown']) {
    window.addEventListener(type, () => output.unlock(), { capture: true, signal });
  }
  document.addEventListener(
    'visibilitychange',
    () => {
      if (document.hidden) output.suspend();
      else output.unlock();
    },
    { signal },
  );
}
