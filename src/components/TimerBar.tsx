// Shared timer visual — "a slow-draining arc or hourglass-style visual...
// not a harsh digital countdown," per every game-type-*.md §4.

type Props = {
  secondsLeft: number;
  totalSeconds: number;
};

export function TimerBar({ secondsLeft, totalSeconds }: Props) {
  const fraction = totalSeconds > 0 ? Math.max(0, Math.min(1, secondsLeft / totalSeconds)) : 0;
  return (
    <div className="timer-bar" aria-hidden="true">
      <div className="timer-bar-fill" style={{ width: `${fraction * 100}%` }} />
    </div>
  );
}
