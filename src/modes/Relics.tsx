import { useEffect, useMemo, useRef, useState } from 'react';
import type { Level, RelicsLevel } from '../content/levels';
import { coinArt, iconArt } from '../content/art';
import { makeRng, shuffle } from '../engine/rng';
import { play } from '../audio/audio';
import type { ModeProps } from './types';

type Tile = { id: number; icon: string; seen: number; done: boolean };

export function Relics({ level, onDone }: ModeProps<Level & RelicsLevel>) {
  const { of, cols, turns, par, shift } = level;
  const [tiles, setTiles] = useState<Tile[]>(() =>
    shuffle(makeRng(Math.floor(Math.random() * 1e9)), level.icons.flatMap((icon) => Array<string>(of).fill(icon))).map((icon, id) => ({ id, icon, seen: 0, done: false })),
  );
  /** Tile id at each board position; the shift moves these, and the tiles glide after. */
  const [slots, setSlots] = useState(() => tiles.map((t) => t.id));
  const [open, setOpen] = useState<number[]>([]);
  const [peeking, setPeeking] = useState(true);
  const [used, setUsed] = useState(0);
  const [misses, setMisses] = useState(0);
  const [sliding, setSliding] = useState<number | null>(null);
  const lock = useRef(true);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const later = (ms: number, fn: () => void) => { timers.current.push(setTimeout(fn, ms)); };
  const rows = tiles.length / cols;
  const place = useMemo(() => new Map(slots.map((id, i) => [id, i])), [slots]);

  useEffect(() => {
    const list = timers.current;
    later(level.peek * 1000, () => { setPeeking(false); lock.current = false; play('fade'); });
    return () => { list.forEach(clearTimeout); list.length = 0; };
    // Runs once per attempt.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function turn(id: number) {
    if (lock.current || open.includes(id) || tiles[id].done) return;
    play('flip');
    const now = [...open, id];
    const next = tiles.map((t) => (t.id === id ? { ...t, seen: t.seen + 1 } : t));
    setTiles(next);
    setOpen(now);
    if (now.length < of) {
      // With threes, a wrong second tile already settles the turn.
      if (now.every((n) => next[n].icon === next[now[0]].icon)) return;
    }
    lock.current = true;
    const spent = used + 1;
    setUsed(spent);
    const match = now.length === of && now.every((n) => next[n].icon === next[now[0]].icon);
    if (match) {
      later(380, () => {
        play('match');
        const after = next.map((t) => (now.includes(t.id) ? { ...t, done: true } : t));
        setTiles(after);
        setOpen([]);
        if (after.every((t) => t.done)) { play('win'); later(900, () => onDone(1 | (spent <= par ? 2 : 0) | (after.every((t) => t.seen <= 3) ? 4 : 0))); }
        else if (spent >= turns) fail();
        else lock.current = false;
      });
      return;
    }
    later(950, () => {
      play('miss');
      setOpen([]);
      if (spent >= turns) return fail();
      const m = misses + 1;
      setMisses(m);
      if (shift && m % shift === 0) {
        const row = (m / shift - 1) % rows;
        setSliding(row);
        later(420, () => {
          play('step');
          setSlots((s) => { const o = [...s]; const line = o.slice(row * cols, (row + 1) * cols); line.unshift(line.pop()!); o.splice(row * cols, cols, ...line); return o; });
        });
        later(1150, () => { setSliding(null); lock.current = false; });
      } else lock.current = false;
    });
  }
  function fail() { play('lose'); later(700, () => onDone(0)); }

  return (
    <div className="relics">
      <div className="mode-bar">
        <span><b>{turns - used}</b> turns left</span>
        <span className={used > par ? 'is-over' : ''}>Par {par}</span>
        {shift > 0 && <span><b>{shift - (misses % shift)}</b> {shift - (misses % shift) === 1 ? 'miss' : 'misses'} until a row slides</span>}
      </div>
      <div className="relic-board" style={{ '--cols': cols, '--rows': rows } as React.CSSProperties}>
        {tiles.map((t) => {
          const at = place.get(t.id)!;
          const up = peeking || t.done || open.includes(t.id);
          const row = Math.floor(at / cols);
          return (
            <button
              key={t.id}
              className={`relic${up ? ' is-up' : ''}${t.done ? ' is-done' : ''}${sliding === row ? ' is-sliding' : ''}`}
              style={{ '--x': at % cols, '--y': row } as React.CSSProperties}
              onClick={() => turn(t.id)}
              aria-label={up ? t.icon.slice(2) : `Face-down relic, row ${row + 1}, column ${(at % cols) + 1}`}
            >
              <span className="relic-in">
                <span className="relic-back"><img src={coinArt(level.chapter)} alt="" draggable={false} /></span>
                <span className="relic-face"><i style={{ maskImage: `url(${iconArt(t.icon)})`, WebkitMaskImage: `url(${iconArt(t.icon)})` }} /></span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
