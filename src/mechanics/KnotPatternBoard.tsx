// Pattern Memory — a.i./plan/game-type-knot-pattern.md

import { useEffect, useMemo, useRef, useState } from 'react';
import type { KnotPatternConfig, Level } from '../types';
import { useCountdown } from '../hooks/useCountdown';
import { TimerBar } from '../components/TimerBar';
import { getKnotIcons } from '../content/mapArt';
import {
  KNOT_BASE_COMPLETION_SCORE,
  KNOT_ROUND_VALUE,
  KNOT_TIME_VALUE_PER_SECOND,
  knotPatternMaxScore,
  streakMultiplier,
} from '../scoring';

const REVEAL_PACE_MS: Record<KnotPatternConfig['revealPace'], number> = {
  slow: 750,
  moderate: 550,
  brisk: 400,
  fast: 280,
};

function generateSequence(length: number, paletteSize: number): number[] {
  return Array.from({ length }, () => Math.floor(Math.random() * paletteSize));
}

type Props = {
  level: Level & KnotPatternConfig;
  attemptKey: number;
  hintSignal: number;
  onComplete: (result: { completed: boolean; score: number; maxScore: number }) => void;
};

export function KnotPatternBoard({ level, attemptKey, hintSignal, onComplete }: Props) {
  const [sequence, setSequence] = useState<number[]>(() =>
    generateSequence(level.targetLength, level.paletteSize),
  );
  const [roundLength, setRoundLength] = useState(1);
  const [phase, setPhase] = useState<'reveal' | 'input' | 'done'>('reveal');
  const [revealStep, setRevealStep] = useState(0);
  const [litSymbol, setLitSymbol] = useState<number | null>(null);
  const [playerInput, setPlayerInput] = useState<number[]>([]);
  const [streakPosition, setStreakPosition] = useState(0);
  const [runningScore, setRunningScore] = useState(0);

  const maxScore = useMemo(
    () => knotPatternMaxScore(level.targetLength, level.parTimeSeconds),
    [level],
  );
  const paceMs = REVEAL_PACE_MS[level.revealPace];
  const symbols = useMemo(() => getKnotIcons(level.map).slice(0, level.paletteSize), [level]);

  useEffect(() => {
    setSequence(generateSequence(level.targetLength, level.paletteSize));
    setRoundLength(1);
    setPhase('reveal');
    setRevealStep(0);
    setLitSymbol(null);
    setPlayerInput([]);
    setStreakPosition(0);
    setRunningScore(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attemptKey, level.id]);

  // Reveal the sequence-so-far, one symbol at a time.
  useEffect(() => {
    if (phase !== 'reveal') return;
    if (revealStep >= roundLength) {
      setLitSymbol(null);
      setPhase('input');
      return;
    }
    const onTimeout = setTimeout(() => setLitSymbol(sequence[revealStep]), 120);
    const offTimeout = setTimeout(() => {
      setLitSymbol(null);
      setRevealStep((s) => s + 1);
    }, paceMs);
    return () => {
      clearTimeout(onTimeout);
      clearTimeout(offTimeout);
    };
  }, [phase, revealStep, roundLength, sequence, paceMs]);

  const secondsLeftRef = useRef(level.parTimeSeconds);

  const finish = (completed: boolean, finalRunningScore: number, secondsLeft: number) => {
    setPhase('done');
    const score = completed
      ? KNOT_BASE_COMPLETION_SCORE + secondsLeft * KNOT_TIME_VALUE_PER_SECOND + finalRunningScore
      : finalRunningScore;
    onComplete({ completed, score, maxScore });
  };

  const secondsLeft = useCountdown(level.parTimeSeconds, phase !== 'done', () => {
    finish(false, runningScore, 0);
  });
  secondsLeftRef.current = secondsLeft;

  // Hint: pulse the next needed symbol without advancing player input.
  const [hintPulse, setHintPulse] = useState<number | null>(null);
  const isFirstHint = useRef(true);
  useEffect(() => {
    if (isFirstHint.current) {
      isFirstHint.current = false;
      return;
    }
    if (phase !== 'input') return;
    const needed = sequence[playerInput.length];
    setHintPulse(needed);
    const t = setTimeout(() => setHintPulse(null), 700);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hintSignal]);

  function handleTap(symbolIndex: number) {
    if (phase !== 'input') return;
    const position = playerInput.length;
    const expected = sequence[position];

    if (symbolIndex !== expected) {
      // Wrong tap: replay at current length, no new symbol added (§2).
      setStreakPosition(0);
      setPlayerInput([]);
      setRevealStep(0);
      setPhase('reveal');
      return;
    }

    const nextInput = [...playerInput, symbolIndex];
    setPlayerInput(nextInput);

    if (nextInput.length === roundLength) {
      const value = KNOT_ROUND_VALUE * streakMultiplier(streakPosition);
      const newRunningScore = runningScore + value;
      setRunningScore(newRunningScore);
      setStreakPosition((p) => p + 1);
      setPlayerInput([]);

      if (roundLength === level.targetLength) {
        finish(true, newRunningScore, secondsLeftRef.current);
      } else {
        setRoundLength((l) => l + 1);
        setRevealStep(0);
        setPhase('reveal');
      }
    }
  }

  return (
    <div className="board">
      <TimerBar secondsLeft={secondsLeft} totalSeconds={level.parTimeSeconds} />
      <p className="stage-header">
        pattern length: {level.targetLength}
        {phase === 'input' && ` — your turn (${playerInput.length}/${roundLength})`}
      </p>
      <div className="knot-grid">
        {symbols.map((symbol, i) => (
          <button
            key={i}
            className={`knot-symbol ${litSymbol === i ? 'knot-symbol--lit' : ''} ${
              hintPulse === i ? 'knot-symbol--hint' : ''
            }`}
            onClick={() => handleTap(i)}
            disabled={phase !== 'input'}
            aria-label={symbol.label}
          >
            {symbol.kind === 'image' ? (
              <img src={symbol.src} alt="" className="knot-symbol-img" />
            ) : (
              symbol.glyph
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
