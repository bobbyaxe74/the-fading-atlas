// Thread Recall — a.i./plan/game-type-thread-recall.md
// Map 4's Key Memory (Level 10) only, per level-blueprint.md §5.

import { useEffect, useMemo, useRef, useState } from 'react';
import type { Level, ThreadRecallConfig } from '../types';
import { useCountdown } from '../hooks/useCountdown';
import { TimerBar } from '../components/TimerBar';
import { getThreadMotif } from '../content/mapArt';
import {
  THREAD_BASE_COMPLETION_SCORE,
  THREAD_TIME_VALUE_PER_SECOND,
  THREAD_WAYPOINT_VALUE,
  streakMultiplier,
  threadRecallMaxScore,
} from '../scoring';

const NODE_LABELS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P'];

function shuffledIndices(length: number): number[] {
  const arr = Array.from({ length }, (_, i) => i);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

type Props = {
  level: Level & ThreadRecallConfig;
  attemptKey: number;
  hintSignal: number;
  onComplete: (result: { completed: boolean; score: number; maxScore: number }) => void;
};

export function ThreadRecallBoard({ level, attemptKey, hintSignal, onComplete }: Props) {
  const L = level.pathLength;
  const [pathOrder, setPathOrder] = useState<number[]>(() => shuffledIndices(L));
  const [phase, setPhase] = useState<'reveal' | 'retrace' | 'done'>('reveal');
  const [revealStep, setRevealStep] = useState(0);
  const [litSlot, setLitSlot] = useState<number | null>(null);
  const [retraceIndex, setRetraceIndex] = useState(0);
  const [lockedSlots, setLockedSlots] = useState<Set<number>>(new Set());
  const [streakPosition, setStreakPosition] = useState(0);
  const [runningScore, setRunningScore] = useState(0);
  const [flashSlot, setFlashSlot] = useState<number | null>(null);

  const maxScore = useMemo(() => threadRecallMaxScore(L, level.parTimeSeconds), [level, L]);

  useEffect(() => {
    setPathOrder(shuffledIndices(L));
    setPhase('reveal');
    setRevealStep(0);
    setLitSlot(null);
    setRetraceIndex(0);
    setLockedSlots(new Set());
    setStreakPosition(0);
    setRunningScore(0);
    setFlashSlot(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attemptKey, level.id, L]);

  // Reveal the path in, 1 through L.
  useEffect(() => {
    if (phase !== 'reveal') return;
    if (revealStep >= L) {
      setLitSlot(null);
      setPhase('retrace');
      return;
    }
    const onT = setTimeout(() => setLitSlot(pathOrder[revealStep]), 150);
    const offT = setTimeout(() => {
      setLitSlot(null);
      setRevealStep((s) => s + 1);
    }, 750);
    return () => {
      clearTimeout(onT);
      clearTimeout(offT);
    };
  }, [phase, revealStep, L, pathOrder]);

  const secondsLeftRef = useRef(level.parTimeSeconds);

  const finish = (completed: boolean, finalRunningScore: number, secondsLeft: number) => {
    setPhase('done');
    const score = completed
      ? THREAD_BASE_COMPLETION_SCORE + secondsLeft * THREAD_TIME_VALUE_PER_SECOND + finalRunningScore
      : finalRunningScore;
    onComplete({ completed, score, maxScore });
  };

  const secondsLeft = useCountdown(level.parTimeSeconds, phase !== 'done', () => {
    finish(false, runningScore, 0);
  });
  secondsLeftRef.current = secondsLeft;

  const expectedSlot = phase === 'retrace' ? pathOrder[L - 1 - retraceIndex] : null;

  const isFirstHint = useRef(true);
  useEffect(() => {
    if (isFirstHint.current) {
      isFirstHint.current = false;
      return;
    }
    if (phase !== 'retrace' || expectedSlot === null) return;
    setFlashSlot(expectedSlot);
    const t = setTimeout(() => setFlashSlot(null), 700);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hintSignal]);

  function handleTap(slotIndex: number) {
    if (phase !== 'retrace' || lockedSlots.has(slotIndex) || expectedSlot === null) return;

    if (slotIndex === expectedSlot) {
      const value = THREAD_WAYPOINT_VALUE * streakMultiplier(streakPosition);
      const newRunningScore = runningScore + value;
      setRunningScore(newRunningScore);
      setStreakPosition((p) => p + 1);
      setLockedSlots((prev) => new Set(prev).add(slotIndex));
      const newRetraceIndex = retraceIndex + 1;
      setRetraceIndex(newRetraceIndex);
      if (newRetraceIndex === L) {
        finish(true, newRunningScore, secondsLeftRef.current);
      }
    } else {
      // Wrong: only the current step re-prompts; locked waypoints are safe.
      setStreakPosition(0);
      setFlashSlot(expectedSlot);
      setTimeout(() => setFlashSlot(null), 500);
    }
  }

  const threadMotif = getThreadMotif(level.map);

  return (
    <div className="board">
      <TimerBar secondsLeft={secondsLeft} totalSeconds={level.parTimeSeconds} />
      {threadMotif && <img src={threadMotif} alt="" className="thread-motif" />}
      <p className="stage-header">
        {phase === 'reveal'
          ? 'Watch the path in…'
          : `Retrace the thread out — ${retraceIndex}/${L}`}
      </p>
      <div className="thread-grid">
        {Array.from({ length: L }, (_, i) => (
          <button
            key={i}
            className={`thread-node ${litSlot === i ? 'thread-node--lit' : ''} ${
              lockedSlots.has(i) ? 'thread-node--locked' : ''
            } ${flashSlot === i ? 'thread-node--hint' : ''}`}
            onClick={() => handleTap(i)}
            disabled={phase !== 'retrace' || lockedSlots.has(i)}
            aria-label={`Waypoint ${NODE_LABELS[i] ?? i + 1}`}
          >
            {NODE_LABELS[i] ?? i + 1}
          </button>
        ))}
      </div>
    </div>
  );
}
