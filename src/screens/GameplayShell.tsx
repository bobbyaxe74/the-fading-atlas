// In-Level Gameplay Shell — a.i./plan/hub-and-map-select-ui.md §3.7.
// Persistent frame around whichever mechanic is playing, plus the two
// level-end states it owns (§3.8): Results Screen and Soft-Fail Moment.

import { useState } from 'react';
import { useGameStore, hasFreeHintToday } from '../state/gameStore';
import { getMapLevels } from '../content/allLevels';
import { MAPS } from '../content/mapMeta';
import { CardFlipBoard } from '../mechanics/CardFlipBoard';
import { SequenceBoard } from '../mechanics/SequenceBoard';
import { CodeRecallBoard } from '../mechanics/CodeRecallBoard';
import { ConstellationBoard } from '../mechanics/ConstellationBoard';
import { KnotPatternBoard } from '../mechanics/KnotPatternBoard';
import { ThreadRecallBoard } from '../mechanics/ThreadRecallBoard';
import { SplitAttentionBoard } from '../mechanics/SplitAttentionBoard';
import { ResultsScreen } from '../components/ResultsScreen';
import { SoftFailOverlay } from '../components/SoftFailOverlay';
import { OnboardingTooltip } from '../components/OnboardingTooltip';
import { SettingsModal } from '../components/SettingsModal';
import { judgeOutcome } from '../scoring';
import type { LevelOutcome } from '../types';

// Mechanic-first-exposure tooltips — a.i./plan/onboarding.md §4 (first table).
// Each fires once, the first time that mechanic appears anywhere in the game.
const MECHANIC_FIRST_EXPOSURE: Record<string, { flagId: string; text: string }> = {
  'map1-level1': {
    flagId: 'mechanic-card-flip-and-match',
    text: 'Flip two cards. Find the matching pair before the board fades.',
  },
  'map1-level5': {
    flagId: 'mechanic-number-flip-sequence',
    text: 'Flip a 0 or a 9 to start a run, then follow the count in order.',
  },
  'map1-bonus': {
    flagId: 'mechanic-knot-pattern',
    text: 'Watch the pattern flash, then tap it back in the same order.',
  },
  'map2-bonus': {
    flagId: 'mechanic-constellation-recall',
    text: 'Watch the stars flash, then tap the same positions from memory.',
  },
  'map3-bonus': {
    flagId: 'mechanic-drinking-cup-match',
    text: 'Only your latest guess stays visible. Correct/Wrong tells you how close it was.',
  },
  'map4-level10': {
    flagId: 'mechanic-thread-recall',
    text: 'Watch the path in, then retrace it in reverse.',
  },
  'map5-level10': {
    flagId: 'mechanic-split-attention',
    text: "Focus swaps between two tracks — watch for which one's live.",
  },
};

export function GameplayShell() {
  const currentMapNumber = useGameStore((s) => s.currentMapNumber);
  const currentLevelId = useGameStore((s) => s.currentLevelId);
  const attemptPhase = useGameStore((s) => s.attemptPhase);
  const attemptKey = useGameStore((s) => s.attemptKey);
  const hintSignal = useGameStore((s) => s.hintSignal);
  const lastOutcome = useGameStore((s) => s.lastOutcome);
  const lastOutcomeIsFirstClear = useGameStore((s) => s.lastOutcomeIsFirstClear);
  const finishAttempt = useGameStore((s) => s.finishAttempt);
  const retryAttempt = useGameStore((s) => s.retryAttempt);
  const nextLevel = useGameStore((s) => s.nextLevel);
  const goToLevelSelect = useGameStore((s) => s.goToLevelSelect);
  const hints = useGameStore((s) => s.hints);
  const useHint = useGameStore((s) => s.useHint);

  const [confirmingLeave, setConfirmingLeave] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const mapLevels = getMapLevels(currentMapNumber);
  const arrayIndex = mapLevels.findIndex((l) => l.id === currentLevelId);
  const level = mapLevels[arrayIndex];
  if (!level) return null;

  const mapName = MAPS.find((m) => m.number === currentMapNumber)!.name;
  const isLastLevel = arrayIndex === mapLevels.length - 1;
  const levelLabel = level.index === 'bonus' ? 'Bonus Memory' : `Level ${level.index}`;
  const canUseFreeHint = hasFreeHintToday(hints, level.id);
  const firstExposure = MECHANIC_FIRST_EXPOSURE[level.id];

  function handleComplete(result: { completed: boolean; score: number; maxScore: number }) {
    const { result: passFail, stars } = judgeOutcome(result.score, result.maxScore, result.completed);
    const outcome: LevelOutcome = {
      result: passFail,
      stars,
      finalScore: result.score,
      maxPossibleScore: result.maxScore,
      completed: result.completed,
    };
    finishAttempt(outcome);
  }

  return (
    <div className="gameplay-shell">
      <div className="gameplay-topbar">
        <div className="topbar-left">
          <button className="settings-gear" onClick={() => setSettingsOpen(true)} aria-label="Settings">
            ⚙
          </button>
          {attemptPhase === 'playing' && (
            <button className="leave-button" onClick={() => setConfirmingLeave(true)}>
              ‹ Map
            </button>
          )}
        </div>
        <span className="level-context">
          {mapName} — {levelLabel}
          {level.isKeyMemory ? ' — Key Memory' : ''}
        </span>
        {attemptPhase === 'playing' ? (
          <button className="hint-button" onClick={() => useHint(level.id)} disabled={!canUseFreeHint}>
            {canUseFreeHint ? 'Hint' : 'Hint used today'}
          </button>
        ) : (
          <span />
        )}
      </div>

      {attemptPhase === 'playing' && (
        <>
          {level.mechanic === 'card-flip-and-match' && (
            <CardFlipBoard key={level.id} level={level} attemptKey={attemptKey} hintSignal={hintSignal} onComplete={handleComplete} />
          )}
          {level.mechanic === 'number-flip-sequence' && (
            <SequenceBoard key={level.id} level={level} attemptKey={attemptKey} hintSignal={hintSignal} onComplete={handleComplete} />
          )}
          {level.mechanic === 'drinking-cup-match' && (
            <CodeRecallBoard key={level.id} level={level} attemptKey={attemptKey} hintSignal={hintSignal} onComplete={handleComplete} />
          )}
          {level.mechanic === 'constellation-recall' && (
            <ConstellationBoard key={level.id} level={level} attemptKey={attemptKey} hintSignal={hintSignal} onComplete={handleComplete} />
          )}
          {level.mechanic === 'knot-pattern' && (
            <KnotPatternBoard key={level.id} level={level} attemptKey={attemptKey} hintSignal={hintSignal} onComplete={handleComplete} />
          )}
          {level.mechanic === 'thread-recall' && (
            <ThreadRecallBoard key={level.id} level={level} attemptKey={attemptKey} hintSignal={hintSignal} onComplete={handleComplete} />
          )}
          {level.mechanic === 'split-attention' && (
            <SplitAttentionBoard key={level.id} level={level} attemptKey={attemptKey} hintSignal={hintSignal} onComplete={handleComplete} />
          )}
          {firstExposure && <OnboardingTooltip flagId={firstExposure.flagId} text={firstExposure.text} />}
        </>
      )}

      {attemptPhase === 'soft-fail' && <SoftFailOverlay onRetry={retryAttempt} />}

      {attemptPhase === 'results' && lastOutcome && (
        <ResultsScreen
          outcome={lastOutcome}
          isLastLevel={isLastLevel}
          storyFragment={lastOutcomeIsFirstClear ? level.storyFragment : null}
          onRetry={retryAttempt}
          onNext={nextLevel}
          onReturnToMap={goToLevelSelect}
        />
      )}

      {confirmingLeave && (
        <div className="confirm-overlay">
          <div className="confirm-dialog">
            <p>Leave this memory unfinished?</p>
            <div className="confirm-actions">
              <button onClick={() => setConfirmingLeave(false)}>Stay</button>
              <button className="secondary" onClick={goToLevelSelect}>
                Leave
              </button>
            </div>
          </div>
        </div>
      )}

      {settingsOpen && <SettingsModal onClose={() => setSettingsOpen(false)} />}
    </div>
  );
}
