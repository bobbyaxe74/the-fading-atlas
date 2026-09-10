import { useEffect, useRef, useState } from 'react';

// Slow-draining countdown, not a harsh digital alarm — tone note shared by
// both game-type-*.md docs (§4 in each).
export function useCountdown(startSeconds: number, active: boolean, onExpire: () => void) {
  const [secondsLeft, setSecondsLeft] = useState(startSeconds);
  const onExpireRef = useRef(onExpire);
  onExpireRef.current = onExpire;

  useEffect(() => {
    setSecondsLeft(startSeconds);
  }, [startSeconds]);

  useEffect(() => {
    if (!active) return;
    if (secondsLeft <= 0) {
      onExpireRef.current();
      return;
    }
    const timeout = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(timeout);
  }, [active, secondsLeft]);

  return secondsLeft;
}
