// Pair Matching — a.i./plan/game-type-card-flip-and-match.md

import { useEffect, useMemo, useRef, useState } from 'react';
import type { CardFlipConfig, Level } from '../types';
import { getCardIcons, type CardIcon } from '../content/mapArt';
import { useCountdown } from '../hooks/useCountdown';
import { TimerBar } from '../components/TimerBar';
import {
  CARD_BASE_COMPLETION_SCORE,
  CARD_PAIR_VALUE,
  CARD_TIME_VALUE_PER_SECOND,
  cardFlipMaxScore,
  streakMultiplier,
} from '../scoring';

type CardState = 'hidden' | 'revealed' | 'matched';

type CardInstance = {
  id: number;
  icon: CardIcon;
  pairId: number;
  state: CardState;
};

function buildDeck(pairs: number, peeking: boolean, map: Level['map']): CardInstance[] {
  const icons = getCardIcons(map).slice(0, pairs);
  const deck: CardInstance[] = [];
  const initialState: CardState = peeking ? 'revealed' : 'hidden';
  icons.forEach((icon, pairId) => {
    deck.push({ id: pairId * 2, icon, pairId, state: initialState });
    deck.push({ id: pairId * 2 + 1, icon, pairId, state: initialState });
  });
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

type Props = {
  level: Level & CardFlipConfig;
  attemptKey: number;
  hintSignal: number;
  onComplete: (result: { completed: boolean; score: number; maxScore: number }) => void;
};

export function CardFlipBoard({ level, attemptKey, hintSignal, onComplete }: Props) {
  const hasPeek = level.peekSeconds > 0;
  const [cards, setCards] = useState<CardInstance[]>(() => buildDeck(level.pairs, hasPeek, level.map));
  const [flippedIds, setFlippedIds] = useState<number[]>([]);
  const [busy, setBusy] = useState(false);
  const [streakPosition, setStreakPosition] = useState(0);
  const [runningScore, setRunningScore] = useState(0);
  const [matchedCount, setMatchedCount] = useState(0);
  const [phase, setPhase] = useState<'peek' | 'playing' | 'done'>(hasPeek ? 'peek' : 'playing');

  const maxScore = useMemo(
    () => cardFlipMaxScore(level.pairs, level.parTimeSeconds),
    [level],
  );

  useEffect(() => {
    setCards(buildDeck(level.pairs, hasPeek, level.map));
    setFlippedIds([]);
    setBusy(false);
    setStreakPosition(0);
    setRunningScore(0);
    setMatchedCount(0);
    setPhase(hasPeek ? 'peek' : 'playing');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attemptKey, level.id]);

  useEffect(() => {
    if (phase !== 'peek') return;
    const timeout = setTimeout(() => {
      setCards((cs) => cs.map((c) => ({ ...c, state: 'hidden' as const })));
      setPhase('playing');
    }, level.peekSeconds * 1000);
    return () => clearTimeout(timeout);
  }, [phase, level.peekSeconds]);

  const secondsLeftRef = useRef(level.parTimeSeconds);

  const finish = (completed: boolean, finalRunningScore: number, secondsLeft: number) => {
    setPhase('done');
    const score = completed
      ? CARD_BASE_COMPLETION_SCORE + secondsLeft * CARD_TIME_VALUE_PER_SECOND + finalRunningScore
      : finalRunningScore;
    onComplete({ completed, score, maxScore });
  };

  const secondsLeft = useCountdown(level.parTimeSeconds, phase === 'playing', () => {
    finish(false, runningScore, 0);
  });
  secondsLeftRef.current = secondsLeft;

  // Hint: briefly flip one still-hidden card of an unmatched pair face-up
  // (location only — the player still has to click it themselves).
  const [hintCardId, setHintCardId] = useState<number | null>(null);
  const isFirstHint = useRef(true);
  useEffect(() => {
    if (isFirstHint.current) {
      isFirstHint.current = false;
      return;
    }
    if (phase !== 'playing') return;
    const target = cards.find((c) => c.state === 'hidden');
    if (!target) return;
    setHintCardId(target.id);
    const t = setTimeout(() => setHintCardId(null), 900);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hintSignal]);

  function handleClick(id: number) {
    if (phase !== 'playing' || busy) return;
    const card = cards.find((c) => c.id === id);
    if (!card || card.state !== 'hidden') return;

    const nextFlipped = [...flippedIds, id];
    setCards((cs) => cs.map((c) => (c.id === id ? { ...c, state: 'revealed' as const } : c)));
    setFlippedIds(nextFlipped);

    if (nextFlipped.length === 2) {
      setBusy(true);
      const [firstId, secondId] = nextFlipped;
      const first = cards.find((c) => c.id === firstId)!;
      const second = id === secondId ? card : cards.find((c) => c.id === secondId)!;
      const isMatch = first.pairId === second.pairId;

      setTimeout(() => {
        if (isMatch) {
          const value = CARD_PAIR_VALUE * streakMultiplier(streakPosition);
          const newRunningScore = runningScore + value;
          const newMatchedCount = matchedCount + 1;
          setCards((cs) =>
            cs.map((c) =>
              c.id === firstId || c.id === secondId ? { ...c, state: 'matched' as const } : c,
            ),
          );
          setStreakPosition((p) => p + 1);
          setRunningScore(newRunningScore);
          setMatchedCount(newMatchedCount);
          setFlippedIds([]);
          setBusy(false);
          if (newMatchedCount === level.pairs) {
            finish(true, newRunningScore, secondsLeftRef.current);
          }
        } else {
          setStreakPosition(0);
          setCards((cs) =>
            cs.map((c) =>
              c.id === firstId || c.id === secondId ? { ...c, state: 'hidden' as const } : c,
            ),
          );
          setFlippedIds([]);
          setBusy(false);
        }
      }, 600);
    }
  }

  return (
    <div className="board">
      <TimerBar secondsLeft={secondsLeft} totalSeconds={level.parTimeSeconds} />
      <div
        className="card-grid"
        style={{ gridTemplateColumns: `repeat(${level.grid[1]}, 1fr)` }}
      >
        {cards.map((card) => {
          const showFace = card.state !== 'hidden' || hintCardId === card.id;
          return (
            <button
              key={card.id}
              className={`card card--${card.state} ${hintCardId === card.id ? 'card--hint' : ''}`}
              onClick={() => handleClick(card.id)}
              disabled={card.state !== 'hidden' || phase !== 'playing'}
              aria-label={card.state === 'hidden' ? 'Hidden card' : card.icon.label}
            >
              {showFace &&
                (card.icon.kind === 'image' ? (
                  <img src={card.icon.src} alt="" className="card-icon-img" />
                ) : (
                  card.icon.glyph
                ))}
            </button>
          );
        })}
      </div>
      {phase === 'peek' && <p className="peek-note">Memorize the board…</p>}
    </div>
  );
}
