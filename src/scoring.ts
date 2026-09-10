// Shared pass/fail/star rule — a.i./plan/progression-and-scoring.md §1-2.
// Per-mechanic scoring formulas — a.i./plan/game-type-card-flip-and-match.md §5
// and a.i./plan/game-type-number-flip-sequence.md §5.

import type { StarRating } from './types';

export const MIN_SCORE_FRACTION = 0.3;
export const MAX_SCORE_FRACTION = 0.7;

// Combo/streak multiplier ladder shared by both mechanics: 1st = x1, 2nd = x1.5,
// 3rd+ = x2, capped — required so max possible score is finite and computable
// (progression-and-scoring.md §3.1).
export function streakMultiplier(streakPosition: number): number {
  if (streakPosition <= 0) return 1;
  if (streakPosition === 1) return 1.5;
  return 2;
}

// Sum of `value * streakMultiplier(i)` over `count` consecutive clean rounds
// — the shared "Clean Streak" max-score shape used by Sequence Recall,
// Constellation Recall, Knot Pattern, and Thread Recall.
export function streakTotal(count: number, value: number): number {
  let total = 0;
  for (let i = 0; i < count; i++) {
    total += value * streakMultiplier(i);
  }
  return total;
}

export function judgeOutcome(
  runningOrFinalScore: number,
  maxPossibleScore: number,
  completed: boolean,
): { result: 'fail' | 'pass'; stars: StarRating } {
  const minScore = MIN_SCORE_FRACTION * maxPossibleScore;
  const maxScore = MAX_SCORE_FRACTION * maxPossibleScore;

  if (!completed) {
    if (runningOrFinalScore < minScore) {
      return { result: 'fail', stars: 0 };
    }
    return { result: 'pass', stars: 1 };
  }

  if (runningOrFinalScore >= maxScore) {
    return { result: 'pass', stars: 3 };
  }
  return { result: 'pass', stars: 2 };
}

// --- Card Flip & Match --------------------------------------------------

export const CARD_PAIR_VALUE = 100;
export const CARD_BASE_COMPLETION_SCORE = 200;
export const CARD_TIME_VALUE_PER_SECOND = 5;

export function cardFlipMaxScore(pairs: number, parTimeSeconds: number): number {
  let comboTotal = 0;
  for (let i = 0; i < pairs; i++) {
    comboTotal += CARD_PAIR_VALUE * streakMultiplier(i);
  }
  const maxTimeBonus = parTimeSeconds * CARD_TIME_VALUE_PER_SECOND;
  return CARD_BASE_COMPLETION_SCORE + maxTimeBonus + comboTotal;
}

export function cardParTimeSeconds(pairs: number): number {
  return 6 * pairs + 15;
}

// --- Number Flip Sequence ------------------------------------------------

export const SET_VALUE = 200;
export const SEQUENCE_BASE_COMPLETION_SCORE = 200;
export const SEQUENCE_TIME_VALUE_PER_SECOND = 3;

export function sequenceMaxScore(sets: number, parTimeSeconds: number): number {
  const maxTimeBonus = parTimeSeconds * SEQUENCE_TIME_VALUE_PER_SECOND;
  return SEQUENCE_BASE_COMPLETION_SCORE + maxTimeBonus + streakTotal(sets, SET_VALUE);
}

export function sequenceParTimeSeconds(totalCoins: number, sets: number): number {
  return 8 * totalCoins + 10 * sets;
}

// --- Code Recall (Drinking Cup Match) ------------------------------------
// game-type-drinking-cup-match.md §5. No par-time formula given in the doc
// (explicitly "attempt-driven more than time-driven, ... once a prototype
// exists") — this is a placeholder, same caveat as every other mechanic's
// first-draft par-time formula.

export const CODE_BASE_COMPLETION_SCORE = 200;
export const CODE_TIME_VALUE_PER_SECOND = 4;
export const CODE_ATTEMPT1_BONUS = 200;
export const CODE_ATTEMPT2_BONUS = 100;

export function codeRecallMaxScore(parTimeSeconds: number): number {
  return CODE_BASE_COMPLETION_SCORE + parTimeSeconds * CODE_TIME_VALUE_PER_SECOND + CODE_ATTEMPT1_BONUS;
}

export function codeRecallParTimeSeconds(slots: number): number {
  return 20 * slots + 30;
}

export function codeRecallAttemptBonus(attemptNumber: number): number {
  if (attemptNumber === 1) return CODE_ATTEMPT1_BONUS;
  if (attemptNumber === 2) return CODE_ATTEMPT2_BONUS;
  return 0;
}

// Best-attempt Correct-count as a fraction of the completion score, per
// game-type-drinking-cup-match.md §5 ("no natural partial-completion unit").
export function codeRecallRunningScore(bestCorrect: number, slots: number): number {
  return (bestCorrect / slots) * CODE_BASE_COMPLETION_SCORE;
}

// --- Constellation Recall (Spatial Memory) -------------------------------

export const CONSTELLATION_VALUE = 150;
export const CONSTELLATION_BASE_COMPLETION_SCORE = 200;
export const CONSTELLATION_TIME_VALUE_PER_SECOND = 4;

export function constellationMaxScore(constellations: number, parTimeSeconds: number): number {
  const maxTimeBonus = parTimeSeconds * CONSTELLATION_TIME_VALUE_PER_SECOND;
  return (
    CONSTELLATION_BASE_COMPLETION_SCORE + maxTimeBonus + streakTotal(constellations, CONSTELLATION_VALUE)
  );
}

export function constellationParTimeSeconds(constellations: number, starsPerConstellation: number): number {
  return constellations * (starsPerConstellation * 8 + 20);
}

// --- Knot Pattern (Pattern Memory) ---------------------------------------

export const KNOT_ROUND_VALUE = 60;
export const KNOT_BASE_COMPLETION_SCORE = 200;
export const KNOT_TIME_VALUE_PER_SECOND = 3;

export function knotPatternMaxScore(targetLength: number, parTimeSeconds: number): number {
  const maxTimeBonus = parTimeSeconds * KNOT_TIME_VALUE_PER_SECOND;
  return KNOT_BASE_COMPLETION_SCORE + maxTimeBonus + streakTotal(targetLength, KNOT_ROUND_VALUE);
}

export function knotPatternParTimeSeconds(targetLength: number): number {
  return 10 * targetLength + 20;
}

// --- Thread Recall (Map 4 Key Memory only) -------------------------------

export const THREAD_WAYPOINT_VALUE = 80;
export const THREAD_BASE_COMPLETION_SCORE = 200;
export const THREAD_TIME_VALUE_PER_SECOND = 4;

export function threadRecallMaxScore(pathLength: number, parTimeSeconds: number): number {
  const maxTimeBonus = parTimeSeconds * THREAD_TIME_VALUE_PER_SECOND;
  return THREAD_BASE_COMPLETION_SCORE + maxTimeBonus + streakTotal(pathLength, THREAD_WAYPOINT_VALUE);
}

export function threadRecallParTimeSeconds(pathLength: number): number {
  return 6 * pathLength + 30;
}

// --- Split Attention (Map 5 Key Memory only) -----------------------------

export const SPLIT_PROMPT_VALUE = 50;
export const SPLIT_BASE_COMPLETION_SCORE = 200;
export const SPLIT_TIME_VALUE_PER_SECOND = 4;
export const SPLIT_BOTH_CLEAN_BONUS = 200;

export function splitAttentionMaxScore(
  trackALength: number,
  trackBPatternLength: number,
  parTimeSeconds: number,
): number {
  const totalPrompts = trackALength + trackBPatternLength;
  const maxTimeBonus = parTimeSeconds * SPLIT_TIME_VALUE_PER_SECOND;
  return (
    SPLIT_BASE_COMPLETION_SCORE +
    maxTimeBonus +
    totalPrompts * SPLIT_PROMPT_VALUE +
    SPLIT_BOTH_CLEAN_BONUS
  );
}

export function splitAttentionParTimeSeconds(trackALength: number, trackBPatternLength: number): number {
  return (trackALength + trackBPatternLength) * 12 + 20;
}
