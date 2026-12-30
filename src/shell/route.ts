import type { GameDefinition } from '../games/types';

/** What a browser history entry shows. */
export type Route =
  | { readonly screen: 'collection' | 'settings' }
  | { readonly screen: 'detail' | 'game'; readonly gameId: string };

/** Number of entries between the collection and each screen. */
export const ROUTE_DEPTH: Readonly<Record<Route['screen'], number>> = {
  collection: 0,
  settings: 1,
  detail: 1,
  game: 2,
};

export interface ResolvedRoute {
  readonly screen: Route['screen'];
  /** Present on the detail and game screens only. */
  readonly game?: GameDefinition;
}

/** Reads a stored history state. Anything unknown, such as a removed game, leads to the collection. */
export function resolveRoute(state: unknown, games: readonly GameDefinition[]): ResolvedRoute {
  if (typeof state !== 'object' || state === null || !('screen' in state)) return { screen: 'collection' };
  const { screen } = state;
  if (screen === 'settings') return { screen };
  const gameId = 'gameId' in state ? state.gameId : undefined;
  const game = games.find(({ id }) => id === gameId);
  if (!game || (screen !== 'detail' && screen !== 'game')) return { screen: 'collection' };
  return { screen, game };
}
