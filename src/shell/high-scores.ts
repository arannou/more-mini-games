import type { GameScores } from '../games/types';

/** Scores kept for each game. */
export const MAX_HIGH_SCORES = 5;

const STORAGE_KEY = 'more-mini-games.high-scores';

export interface HighScore {
  readonly score: number;
  /** When it was first reached, in milliseconds since 1970. */
  readonly time: number;
}

type ScoresByGame = Readonly<Record<string, readonly HighScore[]>>;

export interface HighScoreStore {
  /** Highest first. */
  get(gameId: string): readonly HighScore[];
  /** What a running game needs to show and record its scores. */
  forGame(gameId: string): GameScores;
  /** Forgets every score. Returns false if the device could not delete them. */
  clear(): boolean;
}

/** @param getStorage May throw, as reading `window.localStorage` does when the browser blocks it. */
export function createHighScoreStore(
  getStorage: () => Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> = () => window.localStorage,
  now: () => number = Date.now,
): HighScoreStore {
  let scores: ScoresByGame = {};
  /** Once the device cannot be used, scores last until the page closes. */
  let blocked = false;

  // Read each time, so that a game in another tab does not lose its scores.
  function read(): ScoresByGame {
    if (blocked) return scores;
    try {
      scores = parseHighScores(getStorage().getItem(STORAGE_KEY));
    } catch (error) {
      blocked = true;
      console.warn('Could not read the high scores', error);
    }
    return scores;
  }

  function save(newScores: ScoresByGame): void {
    scores = newScores;
    if (blocked) return;
    try {
      getStorage().setItem(STORAGE_KEY, JSON.stringify(newScores));
    } catch (error) {
      blocked = true;
      console.warn('Could not save the high scores', error);
    }
  }

  const get = (gameId: string): readonly HighScore[] => {
    const all = read();
    return Object.hasOwn(all, gameId) ? all[gameId]! : [];
  };

  return {
    get,
    forGame: (gameId) => ({
      best: get(gameId)[0]?.score ?? 0,
      startGame: () => {
        let recorded: HighScore | undefined;
        return (score) => {
          if (score <= (recorded?.score ?? 0)) return;
          const previous = recorded;
          const entry = { score, time: previous?.time ?? now() };
          recorded = entry;
          const others = get(gameId).filter(
            (other) => other.score !== previous?.score || other.time !== previous.time,
          );
          save({ ...scores, [gameId]: rank([...others, entry]) });
        };
      },
    }),
    clear: () => {
      scores = {};
      try {
        getStorage().removeItem(STORAGE_KEY);
        return true;
      } catch (error) {
        console.warn('Could not delete the high scores', error);
        return false;
      }
    },
  };
}

/** Reads stored scores, leaving out whatever is invalid. */
export function parseHighScores(stored: string | null): ScoresByGame {
  let value: unknown;
  try {
    value = JSON.parse(stored ?? 'null');
  } catch {
    return {};
  }
  if (typeof value !== 'object' || value === null) return {};
  return Object.fromEntries(
    Object.entries(value).map(([gameId, list]: [string, unknown]) => [
      gameId,
      rank(Array.isArray(list) ? list.filter(isHighScore) : []),
    ]),
  );
}

function isHighScore(value: unknown): value is HighScore {
  if (typeof value !== 'object' || value === null || !('score' in value) || !('time' in value)) return false;
  const { score, time } = value;
  return (
    Number.isSafeInteger(score) &&
    (score as number) > 0 &&
    typeof time === 'number' &&
    !Number.isNaN(new Date(time).getTime())
  );
}

/** Highest first, and the oldest first among equals. */
function rank(scores: readonly HighScore[]): readonly HighScore[] {
  return [...scores].sort((a, b) => b.score - a.score || a.time - b.time).slice(0, MAX_HIGH_SCORES);
}
