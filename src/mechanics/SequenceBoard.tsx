// Sequence Recall — a.i./plan/game-type-number-flip-sequence.md

import { useEffect, useMemo, useRef, useState } from 'react';
import type { Level, NumberFlipConfig } from '../types';
import { useCountdown } from '../hooks/useCountdown';
import { TimerBar } from '../components/TimerBar';
import { useGameStore } from '../state/gameStore';
import { OnboardingTooltip } from '../components/OnboardingTooltip';
import { getMapCoinFace } from '../content/mapArt';
import {
  SEQUENCE_BASE_COMPLETION_SCORE,
  SEQUENCE_TIME_VALUE_PER_SECOND,
  SET_VALUE,
  sequenceMaxScore,
  streakMultiplier,
} from '../scoring';

type CoinState = 'hidden' | 'revealed' | 'locked' | 'cleared';

type CoinInstance = {
  id: number;
  digit: number;
  state: CoinState;
};

function buildCoins(sets: number): CoinInstance[] {
  const coins: CoinInstance[] = [];
  let id = 0;
  for (let s = 0; s < sets; s++) {
    for (let digit = 0; digit <= 9; digit++) {
      coins.push({ id: id++, digit, state: 'hidden' });
    }
  }
  for (let i = coins.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [coins[i], coins[j]] = [coins[j], coins[i]];
  }
  return coins;
}

type Direction = 'asc' | 'desc' | null;

type Props = {
  level: Level & NumberFlipConfig;
  attemptKey: number;
  hintSignal: number;
  onComplete: (result: { completed: boolean; score: number; maxScore: number }) => void;
};

export function SequenceBoard({ level, attemptKey, hintSignal, onComplete }: Props) {
  const falseStartTooltipShown = useGameStore((s) =>
    s.tutorialFlagsShown.includes('twist-false-start'),
  );
  const [showFalseStartTooltip, setShowFalseStartTooltip] = useState(false);
  const totalCoins = level.sets * 10;
  const [coins, setCoins] = useState<CoinInstance[]>(() => buildCoins(level.sets));
  const [busy, setBusy] = useState(false);
  const [direction, setDirection] = useState<Direction>(null);
  const [nextNeeded, setNextNeeded] = useState<number | null>(null);
  const [runFlippedIds, setRunFlippedIds] = useState<number[]>([]);
  const [cleanStreakPosition, setCleanStreakPosition] = useState(0);
  const [runningScore, setRunningScore] = useState(0);
  const [clearedSets, setClearedSets] = useState(0);
  const [phase, setPhase] = useState<'playing' | 'done'>('playing');

  const maxScore = useMemo(
    () => sequenceMaxScore(level.sets, level.parTimeSeconds),
    [level],
  );

  useEffect(() => {
    setCoins(buildCoins(level.sets));
    setBusy(false);
    setDirection(null);
    setNextNeeded(null);
    setRunFlippedIds([]);
    setCleanStreakPosition(0);
    setRunningScore(0);
    setClearedSets(0);
    setPhase('playing');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attemptKey, level.id]);

  const secondsLeftRef = useRef(level.parTimeSeconds);

  const finish = (completed: boolean, finalRunningScore: number, secondsLeft: number) => {
    setPhase('done');
    const score = completed
      ? SEQUENCE_BASE_COMPLETION_SCORE +
        secondsLeft * SEQUENCE_TIME_VALUE_PER_SECOND +
        finalRunningScore
      : finalRunningScore;
    onComplete({ completed, score, maxScore });
  };

  const secondsLeft = useCountdown(level.parTimeSeconds, phase === 'playing', () => {
    finish(false, runningScore, 0);
  });
  secondsLeftRef.current = secondsLeft;

  // Hint: briefly reveal the location of the next digit needed in the
  // current run (or, with no run started yet, the location of a valid 0/9 start).
  const [hintCoinId, setHintCoinId] = useState<number | null>(null);
  const isFirstHint = useRef(true);
  useEffect(() => {
    if (isFirstHint.current) {
      isFirstHint.current = false;
      return;
    }
    if (phase !== 'playing') return;
    const target =
      direction === null
        ? coins.find((c) => c.state === 'hidden' && (c.digit === 0 || c.digit === 9))
        : coins.find((c) => c.state === 'hidden' && c.digit === nextNeeded);
    if (!target) return;
    setHintCoinId(target.id);
    const t = setTimeout(() => setHintCoinId(null), 900);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hintSignal]);

  function handleClick(id: number) {
    if (phase !== 'playing' || busy) return;
    const coin = coins.find((c) => c.id === id);
    if (!coin || coin.state !== 'hidden') return;

    setBusy(true);
    setCoins((cs) => cs.map((c) => (c.id === id ? { ...c, state: 'revealed' as const } : c)));

    setTimeout(() => {
      if (direction === null) {
        if (coin.digit === 0 || coin.digit === 9) {
          const dir: Direction = coin.digit === 0 ? 'asc' : 'desc';
          setDirection(dir);
          setNextNeeded(dir === 'asc' ? 1 : 8);
          setRunFlippedIds([id]);
          setCoins((cs) => cs.map((c) => (c.id === id ? { ...c, state: 'locked' as const } : c)));
        } else {
          // False start — no penalty, no streak break.
          setCoins((cs) => cs.map((c) => (c.id === id ? { ...c, state: 'hidden' as const } : c)));
          if (!falseStartTooltipShown) setShowFalseStartTooltip(true);
        }
        setBusy(false);
        return;
      }

      if (coin.digit === nextNeeded) {
        const runComplete = direction === 'asc' ? coin.digit === 9 : coin.digit === 0;
        const clearedIds = [...runFlippedIds, id];

        if (runComplete) {
          const value = SET_VALUE * streakMultiplier(cleanStreakPosition);
          const newRunningScore = runningScore + value;
          const newClearedSets = clearedSets + 1;
          setCoins((cs) =>
            cs.map((c) => (clearedIds.includes(c.id) ? { ...c, state: 'cleared' as const } : c)),
          );
          setDirection(null);
          setNextNeeded(null);
          setRunFlippedIds([]);
          setCleanStreakPosition((p) => p + 1);
          setRunningScore(newRunningScore);
          setClearedSets(newClearedSets);
          setBusy(false);
          if (newClearedSets === level.sets) {
            finish(true, newRunningScore, secondsLeftRef.current);
          }
        } else {
          setCoins((cs) => cs.map((c) => (c.id === id ? { ...c, state: 'locked' as const } : c)));
          setNextNeeded(direction === 'asc' ? (nextNeeded as number) + 1 : (nextNeeded as number) - 1);
          setRunFlippedIds(clearedIds);
          setBusy(false);
        }
      } else {
        // Wrong flip mid-run — this run's coins flip back; cleared sets stay cleared.
        const resetIds = [...runFlippedIds, id];
        setCoins((cs) =>
          cs.map((c) => (resetIds.includes(c.id) ? { ...c, state: 'hidden' as const } : c)),
        );
        setDirection(null);
        setNextNeeded(null);
        setRunFlippedIds([]);
        setCleanStreakPosition(0);
        setBusy(false);
      }
    }, 450);
  }

  const hudMessage =
    direction === null ? 'Flip a 0 or 9 to start a run.' : `Next needed: ${nextNeeded}`;
  const coinFace = getMapCoinFace(level.map);

  return (
    <div className="board">
      <TimerBar secondsLeft={secondsLeft} totalSeconds={level.parTimeSeconds} />
      <p className="stage-header">{hudMessage}</p>
      <div className="coin-grid">
        {coins.map((coin) => (
          <button
            key={coin.id}
            className={`coin coin--${coin.state} ${hintCoinId === coin.id ? 'coin--hint' : ''}`}
            style={coinFace ? { backgroundImage: `url(${coinFace})` } : undefined}
            data-coin-index={coin.id}
            onClick={() => handleClick(coin.id)}
            disabled={coin.state !== 'hidden' || phase !== 'playing'}
            aria-label={coin.state === 'hidden' ? 'Hidden coin' : String(coin.digit)}
          >
            {coin.state === 'hidden' ? (hintCoinId === coin.id ? coin.digit : '') : coin.digit}
          </button>
        ))}
      </div>
      <p className="coin-count-note">{totalCoins} coins on the board</p>
      {showFalseStartTooltip && (
        <OnboardingTooltip
          flagId="twist-false-start"
          text="That bounce-back didn't cost anything — no penalty for a wrong first flip."
        />
      )}
    </div>
  );
}
