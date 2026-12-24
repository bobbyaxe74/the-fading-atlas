import { useCallback, useEffect, useRef, useState } from 'react';
import type { Level, SailLevel } from '../content/levels';
import { HOME_THEME, THEMES } from '../content/theme';
import { VERSES } from '../content/verses';
import { breakersAround, DX, DY, fragmentCells, initialState, MAX_HULL, starsFor, step, width, type Dir, type Order, type SailState } from '../engine/sail';
import { SailScene } from '../render/SailScene';
import { play, playWind, type Sfx } from '../audio/audio';
import { useStore } from '../state/store';
import { Hold, Hull, Lamp, Music, Scroll } from '../ui/icons';
import { WIND_NAMES, Winds } from '../ui/Winds';
import type { ModeProps } from './types';

const CUES: Partial<Record<string, Sfx>> = {
  move: 'step', collect: 'gold', song: 'siren', gust: 'wind', stalker: 'growl', caught: 'caught', lightning: 'thunder', blocked: 'thud', gate: 'gate', won: 'win', lost: 'lose',
};
const KEYS: Record<string, Order> = {
  ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3, w: 0, d: 1, s: 2, a: 3, ' ': 'hold',
};

/** Which verse the ship is on: how many of the song's steps have been sailed, in order. */
function versePlace(s: SailState, w: number): number {
  let cell = s.trail[0];
  let done = 0;
  const visited = new Set(s.trail);
  for (const d of VERSES.flat()) {
    cell += DX[d] + DY[d] * w;
    if (!visited.has(cell)) break;
    done++;
  }
  let v = 0;
  for (let n = 0; v < VERSES.length - 1 && done >= n + VERSES[v].length; v++) n += VERSES[v].length;
  return v;
}

export function Sail({ level, onDone }: ModeProps<Level & SailLevel>) {
  const { chart } = level;
  const theme = level.home ? HOME_THEME : THEMES[level.chapter - 1];
  const settings = useStore((s) => s.settings);
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<SailScene | null>(null);
  const live = useRef(initialState(chart));
  const busy = useRef(false);
  const queued = useRef<Order | null>(null);
  const [state, setState] = useState(live.current);
  const [phase, setPhase] = useState<'study' | 'sail' | 'over'>(level.study ? 'study' : 'sail');
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const [left, setLeft] = useState(level.study);
  const [lanterns, setLanterns] = useState(level.lanterns);
  const [toast, setToast] = useState<string | null>(null);
  const [humming, setHumming] = useState<{ verse: number; lit: Dir | null } | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [noGl, setNoGl] = useState(false);

  const say = useCallback((text: string) => {
    setToast(text);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2000);
  }, []);
  useEffect(() => () => clearTimeout(toastTimer.current), []);

  /** Turns until the next push, and which way it will go. */
  const push = useCallback((s: SailState): { turns: number; dir: Dir } | null => {
    if (chart.singer) {
      const dx = chart.singer.x - s.x, dy = chart.singer.y - s.y;
      return { turns: chart.singer.every - (s.turn % chart.singer.every), dir: Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? 1 : 3) : dy > 0 ? 2 : 0 };
    }
    if (chart.gust) {
      const { every, dirs } = chart.gust;
      return { turns: every - (s.turn % every), dir: dirs[Math.floor(s.turn / every) % dirs.length] };
    }
    return null;
  }, [chart]);

  const settle = useCallback((s: SailState) => {
    const p = push(s);
    scene.current?.warn(p && p.turns === 1 ? p.dir : null);
    scene.current?.setInteractive(true);
  }, [push]);

  useEffect(() => {
    let sc: SailScene;
    try {
      sc = new SailScene(canvas.current!, chart, theme, {
        reducedMotion: settings.calm,
        onCue: (type, e) => {
          if (type === 'bump' && e.type === 'bump') { play(e.hurt ? 'crash' : 'thud'); say(e.hurt ? `You struck ${theme.hazardName}` : 'A wall. A turn lost'); }
          else { const s = CUES[type]; if (s) play(s); }
          if (type === 'gate') say('The gate stays shut: fragments are still missing');
          if (e.type === 'caught') say({ stalker: 'It found you', pursuer: 'The black sails are on you', sentry: 'You were seen', fire: 'The fire caught you' }[e.by]);
        },
      });
    } catch {
      setNoGl(true);
      return;
    }
    scene.current = sc;
    if (!level.study) { sc.fade(true); settle(live.current); }
    return () => { sc.dispose(); scene.current = null; };
    // The scene is built once per attempt; the parent remounts this for a retry.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const begin = useCallback(() => {
    if (phaseRef.current !== 'study') return;
    phaseRef.current = 'sail';
    setPhase('sail');
    play('fade');
    scene.current?.fade();
    settle(live.current);
  }, [settle]);

  useEffect(() => {
    if (phase !== 'study' || settings.unhurried) return;
    if (left <= 0) { begin(); return; }
    const t = setTimeout(() => setLeft((n) => n - 1), 1000);
    return () => clearTimeout(t);
  }, [phase, left, begin, settings.unhurried]);

  const order = useCallback(async (o: Order) => {
    if (phaseRef.current !== 'sail' || !scene.current) return;
    if (busy.current) { queued.current = o; return; }
    busy.current = true;
    const before = live.current;
    const { state: after, events } = step(chart, before, o);
    live.current = after;
    if (after.status !== 'sailing') { phaseRef.current = 'over'; }
    // Show the cost as it lands rather than after the whole animation.
    setState(after);
    await scene.current.play(before, after, events);
    busy.current = false;
    if (!scene.current) return;
    if (after.status !== 'sailing') {
      setPhase('over');
      const st = starsFor(chart, after);
      onDone(after.status === 'won' ? 1 | (st.fragments ? 2 : 0) | (st.unbroken ? 4 : 0) : 0);
      return;
    }
    settle(after);
    const next = queued.current;
    queued.current = null;
    if (next !== null) void order(next);
  }, [chart, onDone, settle]);

  const light = useCallback(() => {
    if (phaseRef.current !== 'sail' || busy.current || lanterns <= 0) return;
    setLanterns((n) => n - 1);
    play('lamp');
    scene.current?.lantern(2.3, 2.4);
  }, [lanterns]);

  const place = level.home ? versePlace(state, width(chart)) : 0;
  const hum = useCallback(async () => {
    if (humming) return;
    for (const d of VERSES[place]) {
      setHumming({ verse: place, lit: null });
      await new Promise((r) => setTimeout(r, 110));
      playWind(d);
      setHumming({ verse: place, lit: d });
      await new Promise((r) => setTimeout(r, 480));
    }
    setHumming(null);
  }, [humming, place]);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest('dialog, input') || document.querySelector('dialog[open]')) return;
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (phaseRef.current === 'study' && (k === 'Enter' || k === ' ')) { e.preventDefault(); begin(); return; }
      if (k in KEYS) { e.preventDefault(); void order(KEYS[k]); }
      else if (k === 'l') light();
      else if (k === 'h' && level.home) void hum();
    };
    addEventListener('keydown', down);
    return () => removeEventListener('keydown', down);
  }, [begin, order, light, hum, level.home]);

  // Tap a neighbouring square, or swipe anywhere.
  const press = useRef<{ x: number; y: number } | null>(null);
  const up = (e: React.PointerEvent) => {
    const p = press.current;
    press.current = null;
    if (!p || phase !== 'sail') return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y;
    if (Math.hypot(dx, dy) > 28) { void order(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : dy > 0 ? 2 : 0); return; }
    const cell = scene.current?.pick(e.clientX, e.clientY);
    if (!cell) return;
    const cx = cell.x - live.current.x, cy = cell.y - live.current.y;
    if (cx === 0 && cy === 0) void order('hold');
    else if (Math.abs(cx) + Math.abs(cy) === 1) void order(cx === 1 ? 1 : cx === -1 ? 3 : cy === 1 ? 2 : 0);
  };

  useEffect(() => {
    if (import.meta.env.DEV) (window as unknown as Record<string, unknown>).__sail = { chart, order, begin, get: () => live.current };
  }, [chart, order, begin]);

  const total = fragmentCells(chart).length;
  const near = breakersAround(chart, state.x, state.y);
  const p = push(state);
  if (noGl) return <div className="notice"><p>This chart needs WebGL, which your browser has turned off. Try enabling hardware acceleration, or another browser.</p></div>;

  return (
    <div className="sail">
      <canvas ref={canvas} className="sail-canvas" onPointerDown={(e) => { press.current = { x: e.clientX, y: e.clientY }; }} onPointerUp={up} aria-label={`Chart, ${width(chart)} by ${chart.rows.length} squares`} />
      <div className="hud-left">
        <div className="hud-stat" aria-label={`${state.hull} of ${MAX_HULL} strength left`}>
          {Array.from({ length: MAX_HULL }, (_, i) => <Hull key={i} className={`ico pip${i < state.hull ? '' : ' is-lost'}`} />)}
        </div>
        <div className="hud-stat" aria-label={`${state.collected.length} of ${total} fragments`}>
          {Array.from({ length: total }, (_, i) => <Scroll key={i} className={`ico pip pip--gold${i < state.collected.length ? '' : ' is-empty'}`} />)}
        </div>
      </div>
      {phase === 'study' && (
        <div className="hud-bottom">
          <button className="btn btn--gold" onClick={begin}>
            I’ll remember it{!settings.unhurried && <span className="count">{left}</span>}
          </button>
        </div>
      )}
      {phase === 'sail' && (
        <div className="hud-bottom">
          <div className={`sense sense--${Math.min(near, 4)}`} role="status">
            <b>{near}</b><span>{theme.sense}</span>
          </div>
          {level.lanterns > 0 && <button className="btn" onClick={light} disabled={!lanterns}><Lamp /> Lantern <span className="count">{lanterns}</span></button>}
          {level.home && <button className="btn btn--gold" onClick={hum} disabled={!!humming}><Music /> Hum verse {place + 1}</button>}
          <button className="btn" onClick={() => void order('hold')} aria-label="Hold for one turn"><Hold /> Hold</button>
          {p && <div className={`sense push${p.turns === 1 ? ' is-now' : ''}`} role="status"><b>{p.turns}</b><span>{chart.singer ? 'Her song' : `Wind ${WIND_NAMES[p.dir].toLowerCase()}`}</span></div>}
          {chart.lightning && <div className="sense push"><b>{chart.lightning - (state.turn % chart.lightning)}</b><span>Lightning</span></div>}
          {chart.fire && <div className="sense push"><b>{chart.fire.every - (state.turn % chart.fire.every)}</b><span>Fire spreads</span></div>}
        </div>
      )}
      {humming && <div className="hum"><Winds lit={humming.lit} small /></div>}
      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  );
}
