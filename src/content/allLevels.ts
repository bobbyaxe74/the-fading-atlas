import type { Level, MapNumber } from '../types';
import { MAP1_LEVELS } from './map1';
import { MAP2_LEVELS } from './map2';
import { MAP3_LEVELS } from './map3';
import { MAP4_LEVELS } from './map4';
import { MAP5_LEVELS } from './map5';
import { MAP6_LEVELS } from './map6';

const BY_MAP: Record<MapNumber, Level[]> = {
  1: MAP1_LEVELS,
  2: MAP2_LEVELS,
  3: MAP3_LEVELS,
  4: MAP4_LEVELS,
  5: MAP5_LEVELS,
  6: MAP6_LEVELS,
};

export function getMapLevels(map: MapNumber): Level[] {
  return BY_MAP[map];
}

export const ALL_LEVELS: Level[] = [
  ...MAP1_LEVELS,
  ...MAP2_LEVELS,
  ...MAP3_LEVELS,
  ...MAP4_LEVELS,
  ...MAP5_LEVELS,
  ...MAP6_LEVELS,
];

export function findLevel(levelId: string): Level | undefined {
  return ALL_LEVELS.find((l) => l.id === levelId);
}
