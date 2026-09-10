// Shared per-level builder functions used by every content/mapN.ts file —
// keeps each map's file focused on parameters + narration, not boilerplate.

import type {
  Level,
  MapNumber,
  CardFlipConfig,
  CodeRecallConfig,
  ConstellationConfig,
  KnotPatternConfig,
} from '../types';
import {
  cardParTimeSeconds,
  codeRecallParTimeSeconds,
  constellationParTimeSeconds,
  knotPatternParTimeSeconds,
  sequenceParTimeSeconds,
  splitAttentionParTimeSeconds,
  threadRecallParTimeSeconds,
} from '../scoring';

export function cardLevel(
  map: MapNumber,
  index: number,
  grid: [number, number],
  pairs: number,
  peekSeconds: number,
  similarityTier: CardFlipConfig['similarityTier'],
  storyBeatRef: string,
  storyFragment: string,
): Level {
  return {
    id: `map${map}-level${index}`,
    map,
    index,
    isKeyMemory: false,
    mechanic: 'card-flip-and-match',
    grid,
    pairs,
    peekSeconds,
    similarityTier,
    storyBeatRef,
    storyFragment,
    parTimeSeconds: cardParTimeSeconds(pairs),
  };
}

export function sequenceLevel(
  map: MapNumber,
  index: number | 'bonus',
  sets: number,
  storyBeatRef: string,
  storyFragment: string,
  isKeyMemory = false,
): Level {
  return {
    id: `map${map}-level${index}`,
    map,
    index,
    isKeyMemory,
    mechanic: 'number-flip-sequence',
    sets,
    storyBeatRef,
    storyFragment,
    parTimeSeconds: sequenceParTimeSeconds(sets * 10, sets),
  };
}

export function threadRecallKeyMemory(
  map: MapNumber,
  pathLength: number,
  storyBeatRef: string,
  storyFragment: string,
): Level {
  return {
    id: `map${map}-level10`,
    map,
    index: 10,
    isKeyMemory: true,
    mechanic: 'thread-recall',
    pathLength,
    storyBeatRef,
    storyFragment,
    parTimeSeconds: threadRecallParTimeSeconds(pathLength),
  };
}

export function splitAttentionKeyMemory(
  map: MapNumber,
  trackALength: number,
  trackBPatternLength: number,
  storyBeatRef: string,
  storyFragment: string,
): Level {
  return {
    id: `map${map}-level10`,
    map,
    index: 10,
    isKeyMemory: true,
    mechanic: 'split-attention',
    trackALength,
    trackBPatternLength,
    storyBeatRef,
    storyFragment,
    parTimeSeconds: splitAttentionParTimeSeconds(trackALength, trackBPatternLength),
  };
}

export function codeRecallBonus(
  map: MapNumber,
  slots: number,
  paletteColors: number,
  storyBeatRef: string,
  storyFragment: string,
): Level {
  return {
    id: `map${map}-bonus`,
    map,
    index: 'bonus',
    isKeyMemory: false,
    mechanic: 'drinking-cup-match',
    slots,
    paletteColors,
    feedbackFadeSeconds: 0,
    storyBeatRef,
    storyFragment,
    parTimeSeconds: codeRecallParTimeSeconds(slots),
  } satisfies Level & CodeRecallConfig;
}

export function constellationBonus(
  map: MapNumber,
  grid: [number, number],
  starsPerConstellation: number,
  constellations: number,
  peekSeconds: number,
  storyBeatRef: string,
  storyFragment: string,
): Level {
  return {
    id: `map${map}-bonus`,
    map,
    index: 'bonus',
    isKeyMemory: false,
    mechanic: 'constellation-recall',
    grid,
    starsPerConstellation,
    constellations,
    peekSeconds,
    decoyFlicker: false,
    storyBeatRef,
    storyFragment,
    parTimeSeconds: constellationParTimeSeconds(constellations, starsPerConstellation),
  } satisfies Level & ConstellationConfig;
}

export function knotPatternBonus(
  map: MapNumber,
  paletteSize: number,
  targetLength: number,
  revealPace: KnotPatternConfig['revealPace'],
  storyBeatRef: string,
  storyFragment: string,
): Level {
  return {
    id: `map${map}-bonus`,
    map,
    index: 'bonus',
    isKeyMemory: false,
    mechanic: 'knot-pattern',
    paletteSize,
    targetLength,
    revealPace,
    storyBeatRef,
    storyFragment,
    parTimeSeconds: knotPatternParTimeSeconds(targetLength),
  } satisfies Level & KnotPatternConfig;
}
