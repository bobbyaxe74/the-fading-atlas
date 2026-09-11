// Split Attention — a.i./plan/game-type-split-attention.md
// Map 5's Key Memory (Level 10) only, per level-blueprint.md §5.
// Track A: a scaled-down Sequence Recall strip (ascending, no duplicates).
// Track B: a scaled-down Knot Pattern strip (fixed length, shown once).

import { useEffect, useMemo, useRef, useState } from 'react';
import type { Level, SplitAttentionConfig } from '../types';
import { useCountdown } from '../hooks/useCountdown';
import { TimerBar } from '../components/TimerBar';
import { getSplitTracks } from '../content/mapArt';
import {
  SPLIT_BASE_COMPLETION_SCORE,
  SPLIT_BOTH_CLEAN_BONUS,
  SPLIT_PROMPT_VALUE,
  SPLIT_TIME_VALUE_PER_SECOND,
  splitAttentionMaxScore,
} from '../scoring';

const TRACK_B_SYMBOLS = ['🌊', '⚡', '🐚', '🌀'];

function shuffledPermutation(length: number): number[] {
  const arr = Array.from({ length }, (_, i) => i + 1);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function randomPattern(length: number, paletteSize: number): number[] {
  return Array.from({ length }, () => Math.floor(Math.random() * paletteSize));
}

type Props = {
  level: Level & SplitAttentionConfig;
  attemptKey: number;
  hintSignal: number;
  onComplete: (result: { completed: boolean; score: number; maxScore: number }) => void;
};

export function SplitAttentionBoard({ level, attemptKey, hintSignal, onComplete }: Props) {
  const { trackALength, trackBPatternLength } = level;

  const [routeAssignment, setRouteAssignment] = useState<number[]>(() => shuffledPermutation(trackALength));
  const [trackBPattern, setTrackBPattern] = useState<number[]>(() =>
    randomPattern(trackBPatternLength, TRACK_B_SYMBOLS.length),
  );
  const [intro, setIntro] = useState<'peekA' | 'peekB' | 'playing' | 'done'>('peekA');
  const [revealStep, setRevealStep] = useState(0);
  const [litB, setLitB] = useState<number | null>(null);

  const [focus, setFocus] = useState<'A' | 'B'>('A');
  const [aNextNeeded, setANextNeeded] = useState(1);
  const [aTurnsUsed, setATurnsUsed] = useState(0);
  const [aLockedSlots, setALockedSlots] = useState<Set<number>>(new Set());
  const [bTurnsUsed, setBTurnsUsed] = useState(0);

  const [runningScore, setRunningScore] = useState(0);
  const [allClean, setAllClean] = useState(true);
  const [hintFlash, setHintFlash] = useState<{ track: 'A' | 'B'; target: number } | null>(null);

  const maxScore = useMemo(
    () => splitAttentionMaxScore(trackALength, trackBPatternLength, level.parTimeSeconds),
    [level, trackALength, trackBPatternLength],
  );

  useEffect(() => {
    setRouteAssignment(shuffledPermutation(trackALength));
    setTrackBPattern(randomPattern(trackBPatternLength, TRACK_B_SYMBOLS.length));
    setIntro('peekA');
    setRevealStep(0);
    setLitB(null);
    setFocus('A');
    setANextNeeded(1);
    setATurnsUsed(0);
    setALockedSlots(new Set());
    setBTurnsUsed(0);
    setRunningScore(0);
    setAllClean(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attemptKey, level.id, trackALength, trackBPatternLength]);

  // Intro: show Track A's layout, then flash Track B's fixed pattern once.
  useEffect(() => {
    if (intro === 'peekA') {
      const t = setTimeout(() => setIntro('peekB'), 2200);
      return () => clearTimeout(t);
    }
    if (intro === 'peekB') {
      if (revealStep >= trackBPatternLength) {
        setLitB(null);
        setIntro('playing');
        return;
      }
      const onT = setTimeout(() => setLitB(trackBPattern[revealStep]), 120);
      const offT = setTimeout(() => {
        setLitB(null);
        setRevealStep((s) => s + 1);
      }, 650);
      return () => {
        clearTimeout(onT);
        clearTimeout(offT);
      };
    }
  }, [intro, revealStep, trackBPatternLength, trackBPattern]);

  const secondsLeftRef = useRef(level.parTimeSeconds);

  const finish = (completed: boolean, finalRunningScore: number, secondsLeft: number, clean: boolean) => {
    setIntro('done');
    const score = completed
      ? SPLIT_BASE_COMPLETION_SCORE +
        secondsLeft * SPLIT_TIME_VALUE_PER_SECOND +
        finalRunningScore +
        (clean ? SPLIT_BOTH_CLEAN_BONUS : 0)
      : finalRunningScore;
    onComplete({ completed, score, maxScore });
  };

  const secondsLeft = useCountdown(level.parTimeSeconds, intro !== 'done', () => {
    finish(false, runningScore, 0, false);
  });
  secondsLeftRef.current = secondsLeft;

  const isFirstHint = useRef(true);
  useEffect(() => {
    if (isFirstHint.current) {
      isFirstHint.current = false;
      return;
    }
    if (intro !== 'playing') return;
    if (focus === 'A') {
      const slot = routeAssignment.findIndex((v) => v === aNextNeeded);
      setHintFlash({ track: 'A', target: slot });
    } else {
      setHintFlash({ track: 'B', target: trackBPattern[bTurnsUsed] });
    }
    const t = setTimeout(() => setHintFlash(null), 700);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hintSignal]);

  function advanceTurn(newATurnsUsed: number, newBTurnsUsed: number, focusWas: 'A' | 'B') {
    const aRemaining = newATurnsUsed < trackALength;
    const bRemaining = newBTurnsUsed < trackBPatternLength;
    if (!aRemaining && !bRemaining) return 'finish' as const;
    if (focusWas === 'A') return bRemaining ? 'B' : 'A';
    return aRemaining ? 'A' : 'B';
  }

  function handleTrackATap(slotIndex: number) {
    if (intro !== 'playing' || focus !== 'A' || aLockedSlots.has(slotIndex)) return;
    const correct = routeAssignment[slotIndex] === aNextNeeded;
    let newRunningScore = runningScore;
    if (correct) {
      newRunningScore = runningScore + SPLIT_PROMPT_VALUE;
      setRunningScore(newRunningScore);
      setALockedSlots((prev) => new Set(prev).add(slotIndex));
      setANextNeeded((n) => n + 1);
    } else {
      setAllClean(false);
    }
    const newATurnsUsed = aTurnsUsed + 1;
    setATurnsUsed(newATurnsUsed);
    const next = advanceTurn(newATurnsUsed, bTurnsUsed, 'A');
    if (next === 'finish') finish(true, newRunningScore, secondsLeftRef.current, allClean && correct);
    else setFocus(next);
  }

  function handleTrackBTap(symbolIndex: number) {
    if (intro !== 'playing' || focus !== 'B') return;
    const expected = trackBPattern[bTurnsUsed];
    const correct = symbolIndex === expected;
    let newRunningScore = runningScore;
    if (correct) {
      newRunningScore = runningScore + SPLIT_PROMPT_VALUE;
      setRunningScore(newRunningScore);
    } else {
      setAllClean(false);
    }
    const newBTurnsUsed = bTurnsUsed + 1;
    setBTurnsUsed(newBTurnsUsed);
    const next = advanceTurn(aTurnsUsed, newBTurnsUsed, 'B');
    if (next === 'finish') finish(true, newRunningScore, secondsLeftRef.current, allClean && correct);
    else setFocus(next);
  }

  const tracks = getSplitTracks(level.map);

  return (
    <div className="board split-board">
      <TimerBar secondsLeft={secondsLeft} totalSeconds={level.parTimeSeconds} />
      <p className="stage-header">
        {intro === 'peekA' && 'Watch the route…'}
        {intro === 'peekB' && 'Watch the storm rhythm…'}
        {intro === 'playing' && `Focus: Track ${focus}`}
      </p>

      <div className={`split-track ${focus === 'A' && intro === 'playing' ? 'split-track--focus' : 'split-track--dim'}`}>
        <p className="split-track-label">
          {tracks && <img src={tracks.trackA} alt="" className="split-track-icon" />}
          Track A — The Route
        </p>
        <div className="thread-grid">
          {routeAssignment.map((value, slotIndex) => (
            <button
              key={slotIndex}
              className={`thread-node ${intro === 'peekA' ? 'thread-node--lit' : ''} ${
                aLockedSlots.has(slotIndex) ? 'thread-node--locked' : ''
              } ${hintFlash?.track === 'A' && hintFlash.target === slotIndex ? 'thread-node--hint' : ''}`}
              onClick={() => handleTrackATap(slotIndex)}
              disabled={intro !== 'playing' || focus !== 'A' || aLockedSlots.has(slotIndex)}
              aria-label={intro === 'peekA' ? `Route marker showing ${value}` : `Route marker ${slotIndex + 1}`}
            >
              {intro === 'peekA' ? value : aLockedSlots.has(slotIndex) ? routeAssignment[slotIndex] : ''}
            </button>
          ))}
        </div>
      </div>

      <div className={`split-track ${focus === 'B' && intro === 'playing' ? 'split-track--focus' : 'split-track--dim'}`}>
        <p className="split-track-label">
          {tracks && <img src={tracks.trackB} alt="" className="split-track-icon" />}
          Track B — The Storm Rhythm
        </p>
        <div className="knot-grid">
          {TRACK_B_SYMBOLS.map((symbol, i) => (
            <button
              key={i}
              className={`knot-symbol ${litB === i ? 'knot-symbol--lit' : ''} ${
                hintFlash?.track === 'B' && hintFlash.target === i ? 'knot-symbol--hint' : ''
              }`}
              onClick={() => handleTrackBTap(i)}
              disabled={intro !== 'playing' || focus !== 'B'}
              aria-label={`Rhythm symbol ${i + 1}`}
            >
              {symbol}
            </button>
          ))}
        </div>
        <p className="split-track-progress">{bTurnsUsed}/{trackBPatternLength}</p>
      </div>
    </div>
  );
}
