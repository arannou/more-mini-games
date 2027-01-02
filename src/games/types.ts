/** What the shell can do with a running game. */
export interface GameHandle {
  /** Stops the game and releases everything it created. Safe to call twice. */
  destroy(): void;
  /**
   * The player asked to leave from outside the game, such as with the browser's
   * Back button. Asks them to confirm if a level is in progress; calls onConfirm
   * if they agree, or at once if nothing would be lost.
   */
  requestQuit(onConfirm: () => void): void;
}

/** What the player chose in the settings. */
export interface SoundSettings {
  readonly muted: boolean;
  /** From 0 (silent) to 100 (loudest). */
  readonly volume: number;
}

/** The high scores of one game. */
export interface GameScores {
  /** Highest score kept when the game was launched, or 0. */
  readonly best: number;
  /**
   * Call it when the player starts a new game. It returns a function to call
   * with the score so far, whenever the player could stop there. Only the highest
   * is kept, so a level that is played again does not add a second score.
   */
  startGame(): (score: number) => void;
}

export interface GameLaunchOptions {
  /** Empty element the game fills. The game must leave it empty when destroyed. */
  readonly container: HTMLElement;
  /** Called when the player quits from the game's own menu. The caller then destroys the game. */
  readonly onQuit: () => void;
  /** Must be respected by every sound the game makes. */
  readonly sound: SoundSettings;
  readonly scores: GameScores;
}

/** Starts the game, or throws after cleaning up if it cannot start. */
export type LaunchGame = (options: GameLaunchOptions) => GameHandle;

export interface ControlScheme {
  readonly title: string;
  readonly steps: readonly string[];
}

/** Everything the collection needs to present a game without loading its code. */
export interface GameDefinition {
  readonly id: string;
  readonly title: string;
  readonly synopsis: readonly string[];
  readonly iconUrl: string;
  readonly picture: {
    readonly url: string;
    readonly alt: string;
    readonly width: number;
    readonly height: number;
  };
  readonly controls: readonly ControlScheme[];
  /** False for a game without points, whose page then shows no scores. True if missing. */
  readonly hasHighScores?: boolean;
  /** Fetches the game code. */
  readonly load: () => Promise<LaunchGame>;
}
