import { afterEach, describe, expect, it, vi } from 'vitest';
import { createHighScoreStore, parseHighScores } from './high-scores';

afterEach(() => vi.restoreAllMocks());

function memoryStorage(): Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> {
  const items = new Map<string, string>();
  return {
    getItem: (key) => items.get(key) ?? null,
    setItem: (key, value) => void items.set(key, value),
    removeItem: (key) => void items.delete(key),
  };
}

/** A store whose clock moves by 1 each time it is read. */
function createStore(storage = memoryStorage()): ReturnType<typeof createHighScoreStore> {
  let time = 0;
  return createHighScoreStore(
    () => storage,
    () => (time += 1),
  );
}

describe('parseHighScores', () => {
  it.each([null, '', 'rubbish', 'null', '3', '[]', '{}'])('finds no score in %j', (stored) => {
    expect(parseHighScores(stored)).toEqual({});
  });

  it('leaves out invalid scores and sorts the others', () => {
    const list = [
      { score: 5, time: 1 },
      { score: -5, time: 1 },
      { score: 1.5, time: 1 },
      { score: '9', time: 1 },
      { score: 9, time: 1e99 },
      { score: 9 },
      null,
      { score: 20, time: 2 },
    ];
    expect(parseHighScores(JSON.stringify({ a: list, b: 'rubbish' }))).toEqual({
      a: [
        { score: 20, time: 2 },
        { score: 5, time: 1 },
      ],
      b: [],
    });
  });
});

describe('createHighScoreStore', () => {
  it('keeps the five highest scores of each game, highest first', () => {
    const store = createStore();
    for (const score of [30, 10, 60, 20, 50, 40]) store.forGame('a').startGame()(score);
    store.forGame('b').startGame()(7);
    expect(store.get('a').map(({ score }) => score)).toEqual([60, 50, 40, 30, 20]);
    expect(store.get('b')).toEqual([{ score: 7, time: 7 }]);
    expect(store.forGame('a').best).toBe(60);
  });

  it('keeps one score for one played game: its highest', () => {
    const store = createStore();
    const record = store.forGame('a').startGame();
    for (const score of [50, 120, 80]) record(score);
    expect(store.get('a')).toEqual([{ score: 120, time: 1 }]);
  });

  it('ignores a score of zero', () => {
    const store = createStore();
    store.forGame('a').startGame()(0);
    expect(store.get('a')).toEqual([]);
    expect(store.forGame('a').best).toBe(0);
  });

  it('has no score for a game named like an object property', () => {
    expect(createStore().get('constructor')).toEqual([]);
  });

  it('finds the scores again next time, and those of another tab', () => {
    const storage = memoryStorage();
    const first = createStore(storage);
    const second = createStore(storage);
    first.forGame('a').startGame()(10);
    second.forGame('a').startGame()(20);
    expect(first.get('a').map(({ score }) => score)).toEqual([20, 10]);
  });

  it('forgets every score', () => {
    const storage = memoryStorage();
    const store = createStore(storage);
    store.forGame('a').startGame()(10);
    expect(store.clear()).toBe(true);
    expect(store.get('a')).toEqual([]);
    expect(createStore(storage).get('a')).toEqual([]);
  });

  it('keeps scores in memory when storage is blocked', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const store = createHighScoreStore(() => {
      throw new Error('Blocked');
    });
    store.forGame('a').startGame()(10);
    expect(store.get('a')).toHaveLength(1);
    expect(store.clear()).toBe(false);
    expect(store.get('a')).toEqual([]);
  });
});
