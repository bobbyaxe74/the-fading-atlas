// Spatial Memory — a.i./plan/game-type-constellation-recall.md
// decoyFlicker isn't rendered yet — no built level enables it (Map 2+ only,
// per §6), so there's nothing to exercise it against yet.

import { useEffect, useMemo, useRef, useState } from 'react';
import type { ConstellationConfig, Level } from '../types';
import { useCountdown } from '../hooks/useCountdown';
import { TimerBar } from '../components/TimerBar';
import { getConstellationSky } from '../content/mapArt';
import {
  CONSTELLATION_BASE_COMPLETION_SCORE,
  CONSTELLATION_TIME_VALUE_PER_SECOND,
  CONSTELLATION_VALUE,
  constellationMaxScore,
  streakMultiplier,
} from '../scoring';

function generateConstellations(count: number, gridSize: number, starsEach: number): number[][] {
  const result: number[][] = [];
  for (let c = 0; c < count; c++) {
    const cells = new Set<number>();
    while (cells.size < starsEach) {
      cells.add(Math.floor(Math.random() * gridSize));
    }
    result.push([...cells]);
  }
  return result;
}

type Props = {
  level: Level & ConstellationConfig;
  attemptKey: number;
  hintSignal: number;
  onComplete: (result: { completed: boolean; score: number; maxScore: number }) => void;
};

export function ConstellationBoard({ level, attemptKey, hintSignal, onComplete }: Props) {
  const gridSize = level.grid[0] * level.grid[1];
  const [constellations, setConstellations] = useState<number[][]>(() =>
    generateConstellations(level.constellations, gridSize, level.starsPerConstellation),
  );
  const [current, setCurrent] = useState(0);
  const [phase, setPhase] = useState<'peek' | 'input' | 'done'>('peek');
  const [litCells, setLitCells] = useState<Set<number>>(new Set());
  const [guessed, setGuessed] = useState<number[]>([]);
  const [lockedCells, setLockedCells] = useState<Set<number>>(new Set());
  const [streakPosition, setStreakPosition] = useState(0);
  const [runningScore, setRunningScore] = useState(0);
  const [hintCell, setHintCell] = useState<number | null>(null);

  const maxScore = useMemo(
    () => constellationMaxScore(level.constellations, level.parTimeSeconds),
    [level],
  );
  const sky = getConstellationSky(level.map);

  useEffect(() => {
    setConstellations(generateConstellations(level.constellations, gridSize, level.starsPerConstellation));
    setCurrent(0);
    setPhase('peek');
    setGuessed([]);
    setLockedCells(new Set());
    setStreakPosition(0);
    setRunningScore(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attemptKey, level.id]);

  // Peek: light the current constellation's cells, then go dark.
  useEffect(() => {
    if (phase !== 'peek') return;
    setLitCells(new Set(constellations[current] ?? []));
    const t = setTimeout(() => {
      setLitCells(new Set());
      setPhase('input');
    }, level.peekSeconds * 1000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, current, constellations, level.peekSeconds]);

  const secondsLeftRef = useRef(level.parTimeSeconds);

  const finish = (completed: boolean, finalRunningScore: number, secondsLeft: number) => {
    setPhase('done');
    const score = completed
      ? CONSTELLATION_BASE_COMPLETION_SCORE +
        secondsLeft * CONSTELLATION_TIME_VALUE_PER_SECOND +
        finalRunningScore
      : finalRunningScore;
    onComplete({ completed, score, maxScore });
  };

  const secondsLeft = useCountdown(level.parTimeSeconds, phase !== 'done', () => {
    finish(false, runningScore, 0);
  });
  secondsLeftRef.current = secondsLeft;

  const isFirstHint = useRef(true);
  useEffect(() => {
    if (isFirstHint.current) {
      isFirstHint.current = false;
      return;
    }
    if (phase !== 'input') return;
    const targetCells = constellations[current] ?? [];
    const stillNeeded = targetCells.find((c) => !guessed.includes(c));
    if (stillNeeded === undefined) return;
    setHintCell(stillNeeded);
    const t = setTimeout(() => setHintCell(null), 700);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hintSignal]);

  function handleTap(cellIndex: number) {
    if (phase !== 'input' || guessed.includes(cellIndex)) return;
    const nextGuessed = [...guessed, cellIndex];
    setGuessed(nextGuessed);

    if (nextGuessed.length === level.starsPerConstellation) {
      const target = new Set(constellations[current]);
      const allCorrect = nextGuessed.every((c) => target.has(c));

      if (allCorrect) {
        const value = CONSTELLATION_VALUE * streakMultiplier(streakPosition);
        const newRunningScore = runningScore + value;
        setRunningScore(newRunningScore);
        setStreakPosition((p) => p + 1);
        setLockedCells((prev) => new Set([...prev, ...constellations[current]]));
        setGuessed([]);

        if (current + 1 === level.constellations) {
          finish(true, newRunningScore, secondsLeftRef.current);
        } else {
          setCurrent((c) => c + 1);
          setPhase('peek');
        }
      } else {
        // Incorrect: replay this constellation's peek, no earlier ones affected.
        setStreakPosition(0);
        setGuessed([]);
        setPhase('peek');
      }
    }
  }

  return (
    <div className="board">
      <TimerBar secondsLeft={secondsLeft} totalSeconds={level.parTimeSeconds} />
      <p className="stage-header">
        stars to find: {level.starsPerConstellation}
        {phase === 'input' && ` — tapped ${guessed.length}/${level.starsPerConstellation}`}
      </p>
      <div
        className="sky-grid"
        style={{
          gridTemplateColumns: `repeat(${level.grid[1]}, 1fr)`,
          ...(sky ? { backgroundImage: `url(${sky})` } : undefined),
        }}
      >
        {Array.from({ length: gridSize }, (_, i) => (
          <button
            key={i}
            className={`sky-cell ${litCells.has(i) ? 'sky-cell--lit' : ''} ${
              lockedCells.has(i) ? 'sky-cell--locked' : ''
            } ${guessed.includes(i) ? 'sky-cell--guessed' : ''} ${hintCell === i ? 'sky-cell--hint' : ''}`}
            onClick={() => handleTap(i)}
            disabled={phase !== 'input' || guessed.includes(i)}
            aria-label={`Sky cell ${i + 1}`}
          />
        ))}
      </div>
    </div>
  );
}
