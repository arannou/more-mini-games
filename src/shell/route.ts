import type { GameDefinition } from '../games/types';

/** What a browser history entry shows. */
export type Route =
  | { readonly screen: 'collection' }
  | { readonly screen: 'detail' | 'game'; readonly gameId: string };

/** Number of entries between the collection and each screen. */
export const ROUTE_DEPTH: Readonly<Record<Route['screen'], number>> = { collection: 0, detail: 1, game: 2 };

export interface ResolvedRoute {
  readonly screen: Route['screen'];
  /** Always present, except on the collection. */
  readonly game?: GameDefinition;
}

/** Reads a stored history state. Anything unknown, such as a removed game, leads to the collection. */
export function resolveRoute(state: unknown, games: readonly GameDefinition[]): ResolvedRoute {
  if (typeof state !== 'object' || state === null || !('screen' in state) || !('gameId' in state)) {
    return { screen: 'collection' };
  }
  const { screen, gameId } = state;
  const game = games.find(({ id }) => id === gameId);
  if (!game || (screen !== 'detail' && screen !== 'game')) return { screen: 'collection' };
  return { screen, game };
}
