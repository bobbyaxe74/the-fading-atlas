// Code Recall — a.i./plan/game-type-drinking-cup-match.md
// Map 3's bonus level (level-blueprint.md §4's random-pick pool).

import { useEffect, useMemo, useRef, useState } from 'react';
import type { CodeRecallConfig, Level } from '../types';
import { useCountdown } from '../hooks/useCountdown';
import { TimerBar } from '../components/TimerBar';
import { getCupIcons } from '../content/mapArt';
import {
  CODE_BASE_COMPLETION_SCORE,
  CODE_TIME_VALUE_PER_SECOND,
  codeRecallAttemptBonus,
  codeRecallMaxScore,
  codeRecallRunningScore,
} from '../scoring';

function generateHiddenRow(slots: number, paletteColors: number): number[] {
  const pool = Array.from({ length: paletteColors }, (_, i) => i);
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, slots);
}

type Props = {
  level: Level & CodeRecallConfig;
  attemptKey: number;
  hintSignal: number;
  onComplete: (result: { completed: boolean; score: number; maxScore: number }) => void;
};

export function CodeRecallBoard({ level, attemptKey, hintSignal, onComplete }: Props) {
  const [hiddenRow, setHiddenRow] = useState<number[]>(() =>
    generateHiddenRow(level.slots, level.paletteColors),
  );
  const [slots, setSlots] = useState<(number | null)[]>(() => Array(level.slots).fill(null));
  const [selected, setSelected] = useState<number | null>(null);
  const [attemptNumber, setAttemptNumber] = useState(0);
  const [bestCorrect, setBestCorrect] = useState(0);
  const [lastResult, setLastResult] = useState<{ correct: number; wrong: number } | null>(null);
  const [phase, setPhase] = useState<'playing' | 'done'>('playing');

  const maxScore = useMemo(() => codeRecallMaxScore(level.parTimeSeconds), [level]);
  const runningScore = codeRecallRunningScore(bestCorrect, level.slots);
  const cups = useMemo(() => getCupIcons(level.map).slice(0, level.paletteColors), [level]);

  useEffect(() => {
    setHiddenRow(generateHiddenRow(level.slots, level.paletteColors));
    setSlots(Array(level.slots).fill(null));
    setSelected(null);
    setAttemptNumber(0);
    setBestCorrect(0);
    setLastResult(null);
    setPhase('playing');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attemptKey, level.id]);

  const secondsLeftRef = useRef(level.parTimeSeconds);

  const finish = (completed: boolean, finalRunningScore: number, secondsLeft: number) => {
    setPhase('done');
    const score = completed
      ? CODE_BASE_COMPLETION_SCORE + secondsLeft * CODE_TIME_VALUE_PER_SECOND + finalRunningScore
      : finalRunningScore;
    onComplete({ completed, score, maxScore });
  };

  const secondsLeft = useCountdown(level.parTimeSeconds, phase === 'playing', () => {
    finish(false, runningScore, 0);
  });
  secondsLeftRef.current = secondsLeft;

  const placedColors = new Set(slots.filter((s): s is number => s !== null));

  function placeInSlot(slotIndex: number) {
    if (phase !== 'playing') return;
    const current = slots[slotIndex];
    if (selected !== null) {
      setSlots((s) => s.map((v, i) => (i === slotIndex ? selected : v)));
      setSelected(null);
    } else if (current !== null) {
      setSlots((s) => s.map((v, i) => (i === slotIndex ? null : v)));
    }
  }

  function handleCheck() {
    if (phase !== 'playing' || slots.some((s) => s === null)) return;
    const correct = slots.reduce<number>((sum, color, i) => sum + (color === hiddenRow[i] ? 1 : 0), 0);
    const wrong = level.slots - correct;
    const newAttemptNumber = attemptNumber + 1;
    setAttemptNumber(newAttemptNumber);
    setLastResult({ correct, wrong });
    setBestCorrect((prev) => Math.max(prev, correct));

    if (correct === level.slots) {
      const bonus = codeRecallAttemptBonus(newAttemptNumber);
      finish(true, bonus, secondsLeftRef.current);
    }
  }

  // Hint: fill exactly one empty-or-wrong slot with its correct color.
  const isFirstHint = useRef(true);
  useEffect(() => {
    if (isFirstHint.current) {
      isFirstHint.current = false;
      return;
    }
    if (phase !== 'playing') return;
    const wrongIndex = slots.findIndex((color, i) => color !== hiddenRow[i]);
    if (wrongIndex === -1) return;
    setSlots((s) => s.map((v, i) => (i === wrongIndex ? hiddenRow[wrongIndex] : v)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hintSignal]);

  return (
    <div className="board">
      <TimerBar secondsLeft={secondsLeft} totalSeconds={level.parTimeSeconds} />
      <p className="stage-header">
        {lastResult ? `Correct: ${lastResult.correct} · Wrong: ${lastResult.wrong}` : 'Place a cup in every slot, then Check'}
      </p>

      <div className="code-slots">
        {slots.map((color, i) => (
          <button
            key={i}
            className="code-slot"
            onClick={() => placeInSlot(i)}
            disabled={phase !== 'playing'}
            aria-label={color === null ? `Empty slot ${i + 1}` : `Slot ${i + 1}: ${cups[color].label}`}
          >
            {color !== null &&
              (cups[color].kind === 'image' ? (
                <img src={cups[color].src} alt="" className="code-cup-img" />
              ) : (
                cups[color].glyph
              ))}
          </button>
        ))}
      </div>

      <button
        className="code-check-button"
        onClick={handleCheck}
        disabled={phase !== 'playing' || slots.some((s) => s === null)}
      >
        Check
      </button>

      <div className="code-palette">
        {cups.map((cup, color) => (
          <button
            key={color}
            className={`code-cup ${placedColors.has(color) ? 'code-cup--placed' : ''} ${
              selected === color ? 'code-cup--selected' : ''
            }`}
            onClick={() => !placedColors.has(color) && setSelected((s) => (s === color ? null : color))}
            disabled={phase !== 'playing' || placedColors.has(color)}
            aria-label={cup.label}
          >
            {cup.kind === 'image' ? <img src={cup.src} alt="" className="code-cup-img" /> : cup.glyph}
          </button>
        ))}
      </div>
    </div>
  );
}
