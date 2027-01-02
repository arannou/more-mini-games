import { bowAndArrow } from './bow-and-arrow/definition';
import { rightGarage } from './right-garage/definition';
import type { GameDefinition } from './types';

/** Games shown in the collection. Only list games that can be played. */
export const games: readonly GameDefinition[] = [bowAndArrow, rightGarage];
