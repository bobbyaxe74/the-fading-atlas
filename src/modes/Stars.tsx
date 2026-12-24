import { useEffect, useMemo, useRef, useState } from 'react';
import type { Level, StarsLevel } from '../content/levels';
import { FIGURES } from '../content/figures';
import { makeRng } from '../engine/rng';
import { play } from '../audio/audio';
import { useStore } from '../state/store';
import type { ModeProps } from './types';

const LIVES = 3;
const key = (a: number, b: number) => (a < b ? `${a}-${b}` : `${b}-${a}`);

export function Stars({ level, onDone }: ModeProps<Level & StarsLevel>) {
  const settings = useStore((s) => s.settings);
  const [round, setRound] = useState(0);
  const [phase, setPhase] = useState<'watch' | 'draw' | 'done'>('watch');
  const [drawn, setDrawn] = useState<string[]>([]);
  const [from, setFrom] = useState<number | null>(null);
  const [wrong, setWrong] = useState<{ a: number; b: number } | null>(null);
  const [slips, setSlips] = useState(0);
  const [here, setHere] = useState<{ x: number; y: number } | null>(null);
  const svg = useRef<SVGSVGElement>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const later = (ms: number, fn: () => void) => { timers.current.push(setTimeout(fn, ms)); };
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const fig = FIGURES[level.figures[round]];
  const real = fig.stars.length;
  const { stars, dust } = useMemo(() => {
    const rng = makeRng(level.chapter * 91 + round * 7 + 3);
    const out: [number, number][] = [...fig.stars];
    // Extra stars, kept clear of the real ones so a tap is never ambiguous.
    for (let i = 0; i < 400 && out.length < real + level.decoys; i++) {
      const p: [number, number] = [8 + rng() * 84, 8 + rng() * 84];
      if (Math.hypot(p[0] - 50, p[1] - 50) < 46 && out.every((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) > 13)) out.push(p);
    }
    return { stars: out, dust: Array.from({ length: 150 }, () => [rng() * 150 - 25, rng() * 150 - 25, 0.12 + rng() * 0.28, rng()]) };
  }, [fig, real, level.chapter, level.decoys, round]);
  const want = useMemo(() => new Set(fig.lines.map(([a, b]) => key(a, b))), [fig]);

  const begin = () => { if (phase === 'watch') { setPhase('draw'); play('fade'); } };
  useEffect(() => {
    if (phase !== 'watch' || settings.unhurried) return;
    const t = setTimeout(() => { setPhase('draw'); play('fade'); }, (level.seconds + fig.lines.length * 0.35) * 1000);
    return () => clearTimeout(t);
  }, [phase, round, level.seconds, fig, settings.unhurried]);

  function join(a: number, b: number) {
    if (a === b || drawn.includes(key(a, b))) return setFrom(b);
    if (want.has(key(a, b))) {
      play('star');
      const now = [...drawn, key(a, b)];
      setDrawn(now);
      setFrom(b);
      if (now.length === want.size) {
        setPhase('done');
        setFrom(null);
        play('win');
        later(1900, () => {
          if (round + 1 < level.figures.length) { setRound(round + 1); setDrawn([]); setPhase('watch'); }
          else onDone(1 | (slips <= 1 ? 2 : 0) | (slips === 0 ? 4 : 0));
        });
      }
      return;
    }
    play('miss');
    setWrong({ a, b });
    later(500, () => setWrong(null));
    setFrom(null);
    setSlips(slips + 1);
    if (slips + 1 >= LIVES) { setPhase('done'); play('lose'); later(1100, () => onDone(0)); }
  }

  function tap(i: number) {
    if (phase !== 'draw') return;
    if (from === null) { play('flip'); setFrom(i); } else if (from !== i) join(from, i);
  }
  function move(e: React.PointerEvent) {
    if (from === null || !svg.current) return;
    const g = svg.current.querySelector<SVGGElement>('.sky')!;
    const m = g.getScreenCTM();
    if (!m) return;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    setHere({ x: p.x, y: p.y });
  }

  useEffect(() => {
    if (import.meta.env.DEV) (window as unknown as Record<string, unknown>).__stars = { lines: fig.lines, phase, round };
  }, [fig, phase, round]);

  const angle = phase === 'watch' ? 0 : level.turn;
  const line = (a: number, b: number, cls: string, i = 0) => <line key={`${cls}${a}-${b}`} className={cls} style={{ animationDelay: `${i * 0.3}s` }} x1={stars[a][0]} y1={stars[a][1]} x2={stars[b][0]} y2={stars[b][1]} pathLength={1} />;
  const won = phase === 'done' && drawn.length === want.size;

  return (
    <div className="stars">
      <div className="mode-bar">
        <span>{phase === 'watch' ? 'Learn the figure' : won ? fig.name : `${want.size - drawn.length} ${want.size - drawn.length === 1 ? 'line' : 'lines'} to draw`}</span>
        <span aria-label={`${LIVES - slips} chances left`}>{Array.from({ length: LIVES }, (_, i) => <i key={i} className={`spark${i < LIVES - slips ? '' : ' is-out'}`} />)}</span>
        <span>Figure {round + 1} of {level.figures.length}</span>
      </div>
      <svg ref={svg} viewBox="-6 -6 112 112" className="sky-view" onPointerMove={move} onPointerDown={(e) => { if (!(e.target as Element).closest('.star')) setFrom(null); }}>
        <defs><radialGradient id="halo"><stop offset="0" stopColor="#fff3cf" /><stop offset=".3" stopColor="#ffdf9a" stopOpacity=".5" /><stop offset="1" stopColor="#ffdf9a" stopOpacity="0" /></radialGradient></defs>
        <g className="sky" key={round} style={{ transform: `rotate(${angle}deg)` }}>
          {dust.map(([x, y, r, o], i) => <circle key={i} cx={x} cy={y} r={r} fill="#fff" opacity={0.15 + o * 0.5} />)}
          {phase === 'watch' && fig.lines.map(([a, b], i) => line(a, b, 'fig-line fig-line--shown', i))}
          {drawn.map((k) => { const [a, b] = k.split('-').map(Number); return line(a, b, `fig-line${won ? ' is-won' : ''}`); })}
          {wrong && line(wrong.a, wrong.b, 'fig-line fig-line--wrong')}
          {from !== null && here && <line className="fig-line fig-line--loose" x1={stars[from][0]} y1={stars[from][1]} x2={here.x} y2={here.y} />}
          {stars.map(([x, y], i) => (
            <g key={i} role="button" tabIndex={phase === 'draw' ? 0 : -1} aria-label={`Star ${i + 1}`} className={`star${from === i ? ' is-from' : ''}${won && i < real ? ' is-won' : ''}`}
              onPointerDown={(e) => { e.currentTarget.releasePointerCapture?.(e.pointerId); tap(i); }}
              onPointerUp={() => { if (from !== null && from !== i) tap(i); }}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(i); } }}>
              <circle cx={x} cy={y} r={6} fill="transparent" />
              <circle cx={x} cy={y} r={4} fill="url(#halo)" className="star-halo" />
              <circle cx={x} cy={y} r={1.05} fill="#fffaf0" />
            </g>
          ))}
        </g>
      </svg>
      {phase === 'watch' && <div className="hud-bottom"><button className="btn btn--gold" onClick={begin}>I’ll remember it</button></div>}
    </div>
  );
}
