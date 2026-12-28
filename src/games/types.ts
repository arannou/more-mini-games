/** What the shell can do with a running game. */
export interface GameHandle {
  /** Stops the game and releases everything it created. Safe to call twice. */
  destroy(): void;
}

export interface GameLaunchOptions {
  /** Empty element the game fills. The game must leave it empty when destroyed. */
  readonly container: HTMLElement;
  /** Called when the player quits from the game's own menu. The caller then destroys the game. */
  readonly onQuit: () => void;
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
  /** Fetches the game code. */
  readonly load: () => Promise<LaunchGame>;
}
