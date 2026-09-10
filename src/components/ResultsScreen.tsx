// Results Screen — a.i./plan/hub-and-map-select-ui.md §3.8.
// Fires only for a banked outcome (1/2/3 stars); a hard fail is the separate,
// lighter SoftFailOverlay. No score number is ever shown — only stars.

import type { LevelOutcome } from '../types';

type Props = {
  outcome: LevelOutcome;
  isLastLevel: boolean;
  storyFragment: string | null;
  onRetry: () => void;
  onNext: () => void;
  onReturnToMap: () => void;
};

export function ResultsScreen({
  outcome,
  isLastLevel,
  storyFragment,
  onRetry,
  onNext,
  onReturnToMap,
}: Props) {
  const { stars, completed } = outcome;

  const heading = stars === 3 ? 'Voyage Recalled' : completed ? 'Chart Restored' : 'A Fragment Surfaces';
  const subline = completed
    ? 'The memory is whole again.'
    : "The memory isn't whole yet, but something of it remains.";

  return (
    <div className="results">
      <h1>{heading}</h1>
      <p className="stars" aria-label={`${stars} of 3 stars`}>
        {'★'.repeat(stars)}
        {'☆'.repeat(3 - stars)}
      </p>
      <p className="hint-text">{subline}</p>
      {storyFragment && <p className="story-fragment">{storyFragment}</p>}
      <div className="results-actions">
        <button className="secondary" onClick={onRetry}>
          Replay
        </button>
        {!isLastLevel && <button onClick={onNext}>Next Level</button>}
        <button className={isLastLevel ? '' : 'secondary'} onClick={onReturnToMap}>
          Return to Map
        </button>
      </div>
    </div>
  );
}
