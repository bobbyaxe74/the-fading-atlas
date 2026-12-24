import type { Dir } from '../engine/sail.ts';

/**
 * Timandra's tide-song. Each voyage teaches one verse; each string of the
 * instrument is one of the four winds. Played end to end, the six verses are
 * the course home, and the last chart is built directly from this array.
 */
export const VERSES: Dir[][] = [
  [0, 0, 1, 0],
  [1, 0, 3, 0],
  [3, 3, 0, 1, 0],
  [1, 1, 2, 1, 0],
  [0, 0, 3, 0, 3, 3],
  [3, 0, 0, 1, 0, 1],
];
