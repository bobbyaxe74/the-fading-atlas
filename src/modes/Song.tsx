import { useCallback, useEffect, useRef, useState } from 'react';
import type { Level, SongLevel } from '../content/levels';
import type { Dir } from '../engine/sail';
import { play, playWind } from '../audio/audio';
import { Winds } from '../ui/Winds';
import type { ModeProps } from './types';

const LIVES = 3;
const KEYS: Record<string, Dir> = { ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3, w: 0, d: 1, s: 2, a: 3 };
const ORDINAL = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth'];

export function Song({ level, onDone }: ModeProps<Level & SongLevel>) {
  const [round, setRound] = useState(0);
  const [phase, setPhase] = useState<'ready' | 'listen' | 'answer' | 'done'>('ready');
  const [lit, setLit] = useState<Dir | null>(null);
  const [at, setAt] = useState(0);
  const [slips, setSlips] = useState(0);
  const alive = useRef(true);
  const r = level.rounds[round];
  const answer = r.backwards ? [...r.notes].reverse() : r.notes;

  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  const wait = (ms: number) => new Promise((ok) => setTimeout(ok, ms));

  const listen = useCallback(async (n: number) => {
    setPhase('listen');
    setAt(0);
    await wait(650);
    for (const d of level.rounds[n].notes) {
      if (!alive.current) return;
      setLit(d);
      playWind(d);
      await wait(level.tempo * 0.72);
      setLit(null);
      await wait(level.tempo * 0.28);
    }
    if (alive.current) setPhase('answer');
  }, [level]);

  const press = useCallback(async (d: Dir) => {
    if (phase !== 'answer') return;
    setLit(d);
    setTimeout(() => { if (alive.current) setLit((l) => (l === d ? null : l)); }, 240);
    if (d !== answer[at]) {
      play('miss');
      const n = slips + 1;
      setSlips(n);
      setPhase('done');
      await wait(900);
      if (!alive.current) return;
      if (n >= LIVES) { play('lose'); onDone(0); } else void listen(round);
      return;
    }
    playWind(d);
    if (at + 1 < answer.length) { setAt(at + 1); return; }
    setAt(at + 1);
    setPhase('done');
    await wait(500);
    play('gold');
    await wait(r.verse ? 1500 : 900);
    if (!alive.current) return;
    if (round + 1 < level.rounds.length) { setRound(round + 1); void listen(round + 1); }
    else { play('win'); onDone(1 | (slips <= 1 ? 2 : 0) | (slips === 0 ? 4 : 0)); }
  }, [phase, answer, at, slips, round, level, r, listen, onDone]);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (document.querySelector('dialog[open]')) return;
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (k in KEYS && !e.repeat) { e.preventDefault(); void press(KEYS[k]); }
    };
    addEventListener('keydown', down);
    return () => removeEventListener('keydown', down);
  }, [press]);

  useEffect(() => {
    if (import.meta.env.DEV) (window as unknown as Record<string, unknown>).__song = { answer, phase, round, at };
  }, [answer, phase, round, at]);

  const title = r.verse ? `The ${ORDINAL[r.verse - 1]} verse` : r.backwards ? 'Answer it backwards' : 'An answering phrase';
  return (
    <div className="song">
      <div className="mode-bar">
        <span>Phrase {round + 1} of {level.rounds.length}</span>
        <span aria-label={`${LIVES - slips} chances left`}>{Array.from({ length: LIVES }, (_, i) => <i key={i} className={`spark${i < LIVES - slips ? '' : ' is-out'}`} />)}</span>
      </div>
      <p className="song-title" role="status">
        {phase === 'ready' ? 'The strings are named for the winds' : title}
        <small>{phase === 'listen' ? 'Listen' : phase === 'answer' ? (r.backwards ? 'Last note first' : 'Your turn') : '\u00a0'}</small>
      </p>
      <Winds lit={lit} onPress={phase === 'answer' ? press : undefined} back={!!r.backwards && phase !== 'ready'} />
      <div className="song-notes" aria-hidden="true">{r.notes.map((_, i) => <i key={i} className={i < at ? 'is-on' : ''} />)}</div>
      {phase === 'ready' && <button className="btn btn--gold" onClick={() => void listen(0)}>Listen</button>}
    </div>
  );
}
