// Soft-Fail Moment — a.i./plan/hub-and-map-select-ui.md §3.8.
// Deliberately lighter than the Results Screen: no stars, no story fragment,
// stays inside the Gameplay Shell, one tap straight into a fresh attempt.

type Props = {
  onRetry: () => void;
};

export function SoftFailOverlay({ onRetry }: Props) {
  return (
    <div className="soft-fail">
      <p>The memory slips — try again?</p>
      <button onClick={onRetry}>Try Again</button>
    </div>
  );
}
