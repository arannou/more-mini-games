import { describe, expect, it } from 'vitest';
import type { GameDefinition } from '../games/types';
import { resolveRoute } from './route';

const game: GameDefinition = {
  id: 'test-game',
  title: 'Test game',
  synopsis: [],
  iconUrl: '',
  picture: { url: '', alt: '', width: 1, height: 1 },
  controls: [],
  load: () => Promise.reject(new Error('Not used')),
};

describe('resolveRoute', () => {
  it.each(['detail', 'game'])('finds the game of a %s entry', (screen) => {
    expect(resolveRoute({ screen, gameId: 'test-game' }, [game])).toEqual({ screen, game });
  });

  it('finds the settings', () => {
    expect(resolveRoute({ screen: 'settings' }, [game])).toEqual({ screen: 'settings' });
  });

  it.each([
    null,
    undefined,
    'game',
    {},
    { screen: 'collection' },
    { screen: 'detail' },
    { screen: 'detail', gameId: 'removed-game' },
    { screen: 'unknown', gameId: 'test-game' },
  ])('leads to the collection for %j', (state) => {
    expect(resolveRoute(state, [game])).toEqual({ screen: 'collection' });
  });
});
