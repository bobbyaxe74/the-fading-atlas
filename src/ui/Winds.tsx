import type { Dir } from '../engine/sail';

export const WIND_NAMES = ['North', 'East', 'South', 'West'] as const;

/** The four strings, laid out as the four winds they are named for. */
export function Winds({ lit, onPress, back = false, small = false }: { lit: Dir | null; onPress?: (d: Dir) => void; back?: boolean; small?: boolean }) {
  return (
    <div className={`winds${back ? ' winds--back' : ''}${small ? ' winds--small' : ''}`}>
      <svg viewBox="0 0 200 200" className="winds-rose" aria-hidden="true">
        <circle cx="100" cy="100" r="92" /><circle cx="100" cy="100" r="84" /><circle cx="100" cy="100" r="30" />
        {Array.from({ length: 32 }, (_, i) => <line key={i} x1="100" y1="16" x2="100" y2={i % 8 ? 21 : 27} transform={`rotate(${i * 11.25} 100 100)`} />)}
        <path d="M100 24L108 92 176 100 108 108 100 176 92 108 24 100 92 92z" />
      </svg>
      {([0, 1, 2, 3] as Dir[]).map((d) => (
        <button key={d} className={`wind wind-${d}${lit === d ? ' is-lit' : ''}`} onPointerDown={(e) => { e.preventDefault(); onPress?.(d); }} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPress?.(d); } }} disabled={!onPress} aria-label={`${WIND_NAMES[d]} wind`}>
          <span>{WIND_NAMES[d][0]}</span>
        </button>
      ))}
    </div>
  );
}
