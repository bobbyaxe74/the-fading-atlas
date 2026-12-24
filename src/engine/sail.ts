/**
 * The sailing engine: a pure, deterministic, turn-based simulation.
 *
 * No rendering, timers or randomness live here. `step` takes a state and an
 * order and returns the next state plus an ordered list of events, which the 3D
 * scene plays back. Keeping it pure is what lets scripts/charts.ts prove every
 * chart can be finished with full stars.
 */

/** 0 north, 1 east, 2 south, 3 west. */
export type Dir = 0 | 1 | 2 | 3;
export type Order = Dir | 'hold';

export const DX = [0, 1, 0, -1] as const;
export const DY = [-1, 0, 1, 0] as const;

/**
 * Chart legend
 *   .  open water / ground        #  hidden hazard (costs a hull)
 *   W  hidden wall (costs a turn) L  landmark, always visible, impassable
 *   ^>v<  current, carries you on ~  ice, you slide until something stops you
 *   *  memory fragment            S  start      H  harbour
 */
export type Chart = {
  rows: string[];
  /** Calls the vessel one cell toward her every `every` turns. */
  singer?: { x: number; y: number; every: number };
  /** Pushes one cell every `every` turns, working through `dirs` in order. */
  gust?: { every: number; dirs: Dir[] };
  /** Hunts by the shortest path, one step every `every` turns. */
  stalker?: { x: number; y: number; every: number };
  /** Follows your exact wake, `delay` turns behind. */
  pursuer?: { delay: number };
  /** Walk back and forth between two points, lighting the ground ahead. */
  sentries?: { ax: number; ay: number; bx: number; by: number }[];
  /** Someone is walking in your footsteps and must not be seen either. */
  companion?: boolean;
  /** Burning cells, spreading every `every` turns. */
  fire?: { cells: [number, number][]; every: number };
  /** The whole chart flashes into view every `lightning` turns. */
  lightning?: number;
  /** The harbour stays shut until every fragment is aboard. */
  mustCollect?: boolean;
};

export type SailState = {
  x: number;
  y: number;
  hull: number;
  turn: number;
  collected: number[];
  /** Cells whose contents the player has found out the hard way. */
  known: number[];
  trail: number[];
  stalker: number;
  grace: number;
  damageTaken: number;
  status: 'sailing' | 'won' | 'lost';
};

export type SailEvent =
  | { type: 'move'; x: number; y: number; cause: 'order' | 'current' | 'ice' | 'song' | 'gust' }
  | { type: 'bump'; x: number; y: number; cell: number; hurt: boolean }
  | { type: 'blocked'; dir: Dir }
  | { type: 'hold' }
  | { type: 'collect'; cell: number }
  | { type: 'song' }
  | { type: 'gust'; dir: Dir }
  | { type: 'stalker'; cell: number }
  | { type: 'caught'; by: 'stalker' | 'pursuer' | 'sentry' | 'fire' }
  | { type: 'lightning' }
  | { type: 'gate' }
  | { type: 'won' }
  | { type: 'lost' };

export const MAX_HULL = 3;

export const width = (c: Chart) => c.rows[0].length;
export const height = (c: Chart) => c.rows.length;
export const cellAt = (c: Chart, x: number, y: number): string => c.rows[y]?.[x] ?? 'X';

export function findCell(c: Chart, ch: string): { x: number; y: number } {
  for (let y = 0; y < c.rows.length; y++) {
    const x = c.rows[y].indexOf(ch);
    if (x >= 0) return { x, y };
  }
  throw new Error(`chart has no "${ch}"`);
}

export function fragmentCells(c: Chart): number[] {
  const out: number[] = [];
  c.rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) if (row[x] === '*') out.push(y * row.length + x);
  });
  return out;
}

export function initialState(c: Chart): SailState {
  const s = findCell(c, 'S');
  return {
    x: s.x,
    y: s.y,
    hull: MAX_HULL,
    turn: 0,
    collected: [],
    known: [],
    trail: [s.y * width(c) + s.x],
    stalker: c.stalker ? c.stalker.y * width(c) + c.stalker.x : -1,
    grace: 0,
    damageTaken: 0,
    status: 'sailing',
  };
}

const solid = (ch: string) => ch === 'L' || ch === 'W' || ch === 'X';
const currentDir = (ch: string): Dir | null => {
  const i = '^>v<'.indexOf(ch);
  return i < 0 ? null : (i as Dir);
};

const fireCache = new WeakMap<Chart, Set<number>[]>();
const NO_FIRE: Set<number> = new Set();

/** Cells on fire once `turn` turns have passed. */
export function fireAt(c: Chart, turn: number): Set<number> {
  if (!c.fire) return NO_FIRE;
  const w = width(c);
  let stages = fireCache.get(c);
  if (!stages) {
    stages = [new Set(c.fire.cells.map(([x, y]) => y * w + x))];
    // Precompute until the fire has nowhere left to go.
    for (;;) {
      const last = stages[stages.length - 1];
      const next = new Set(last);
      for (const cell of last)
        for (let d = 0; d < 4; d++) {
          const x = (cell % w) + DX[d];
          const y = Math.floor(cell / w) + DY[d];
          const ch = cellAt(c, x, y);
          if (!solid(ch) && ch !== 'H') next.add(y * w + x);
        }
      if (next.size === last.size) break;
      stages.push(next);
    }
    fireCache.set(c, stages);
  }
  return stages[Math.min(Math.floor(turn / c.fire.every), stages.length - 1)];
}

/** Where a sentry stands on a given turn, which way it faces, and what it lights. */
export function sentryAt(c: Chart, index: number, turn: number) {
  const s = c.sentries![index];
  const len = Math.abs(s.bx - s.ax) + Math.abs(s.by - s.ay);
  const sx = Math.sign(s.bx - s.ax);
  const sy = Math.sign(s.by - s.ay);
  const t = turn % (2 * len);
  const outbound = t < len;
  const k = outbound ? t : 2 * len - t;
  const x = s.ax + sx * k;
  const y = s.ay + sy * k;
  const fx = outbound ? sx : -sx;
  const fy = outbound ? sy : -sy;
  const w = width(c);
  const lit = [y * w + x];
  for (let i = 1; i <= 2; i++) {
    if (solid(cellAt(c, x + fx * i, y + fy * i))) break;
    lit.push((y + fy * i) * w + x + fx * i);
  }
  return { x, y, fx, fy, lit };
}

/** One shortest-path step from `from` toward `to`; stays put if there is no way. */
function huntStep(c: Chart, from: number, to: number): number {
  if (from === to) return from;
  const w = width(c);
  const prev = new Map<number, number>([[to, to]]);
  const queue = [to];
  for (let i = 0; i < queue.length; i++) {
    const cell = queue[i];
    for (let d = 0; d < 4; d++) {
      const x = (cell % w) + DX[d];
      const y = Math.floor(cell / w) + DY[d];
      const next = y * w + x;
      const ch = cellAt(c, x, y);
      if (solid(ch) || ch === '#' || prev.has(next)) continue;
      prev.set(next, cell);
      if (next === from) return cell;
      queue.push(next);
    }
  }
  return from;
}

/** Hidden hazards in the eight cells around a point: the "white water" count. */
export function breakersAround(c: Chart, x: number, y: number): number {
  let n = 0;
  for (let dy = -1; dy <= 1; dy++)
    for (let dx = -1; dx <= 1; dx++) if (cellAt(c, x + dx, y + dy) === '#') n++;
  return n;
}

export function step(c: Chart, prev: SailState, order: Order): { state: SailState; events: SailEvent[] } {
  if (prev.status !== 'sailing') return { state: prev, events: [] };
  const w = width(c);
  const s: SailState = {
    ...prev,
    collected: [...prev.collected],
    known: [...prev.known],
    trail: [...prev.trail],
    grace: Math.max(0, prev.grace - 1),
  };
  const events: SailEvent[] = [];
  const here = () => s.y * w + s.x;
  const learn = (cell: number) => {
    if (!s.known.includes(cell)) s.known.push(cell);
  };
  const hurt = () => {
    s.hull--;
    s.damageTaken++;
    if (s.hull <= 0) s.status = 'lost';
  };
  const caught = (by: 'stalker' | 'pursuer' | 'sentry' | 'fire') => {
    if (s.grace > 0 || s.status !== 'sailing') return;
    events.push({ type: 'caught', by });
    s.grace = 3;
    hurt();
  };

  /** Try to enter the next cell; true if we moved. */
  const enter = (dir: Dir, cause: Extract<SailEvent, { type: 'move' }>['cause']): boolean => {
    const x = s.x + DX[dir];
    const y = s.y + DY[dir];
    const cell = y * w + x;
    const ch = cellAt(c, x, y);
    if (ch === 'L' || ch === 'X') return false;
    if (ch === 'W' || ch === '#' || fireAt(c, s.turn).has(cell)) {
      learn(cell);
      events.push({ type: 'bump', x, y, cell, hurt: ch !== 'W' });
      if (ch !== 'W') hurt();
      return false;
    }
    s.x = x;
    s.y = y;
    s.trail.push(cell);
    events.push({ type: 'move', x, y, cause });
    if (ch === '*' && !s.collected.includes(cell)) {
      s.collected.push(cell);
      events.push({ type: 'collect', cell });
    }
    return true;
  };

  /** Ride currents and ice until the vessel comes to rest. */
  const settle = (dir: Dir) => {
    const seen = new Set<number>();
    while (s.status === 'sailing' && !seen.has(here())) {
      seen.add(here());
      const ch = cellAt(c, s.x, s.y);
      const flow = currentDir(ch);
      if (flow !== null) {
        if (!enter(flow, 'current')) break;
        dir = flow;
      } else if (ch === '~') {
        if (!enter(dir, 'ice')) break;
      } else break;
    }
  };

  if (order === 'hold') {
    events.push({ type: 'hold' });
  } else {
    const ahead = cellAt(c, s.x + DX[order], s.y + DY[order]);
    if (ahead === 'L' || ahead === 'X') return { state: prev, events: [{ type: 'blocked', dir: order }] };
    if (enter(order, 'order')) settle(order);
  }
  s.turn++;

  const arrived = () => {
    if (s.status !== 'sailing' || cellAt(c, s.x, s.y) !== 'H') return false;
    if (c.mustCollect && s.collected.length < fragmentCells(c).length) {
      events.push({ type: 'gate' });
      return false;
    }
    s.status = 'won';
    events.push({ type: 'won' });
    return true;
  };

  if (!arrived() && s.status === 'sailing') {
    if (c.stalker && s.stalker === here()) {
      caught('stalker');
      s.stalker = c.stalker.y * w + c.stalker.x;
    }
    if (c.singer && s.turn % c.singer.every === 0) {
      const dx = c.singer.x - s.x;
      const dy = c.singer.y - s.y;
      const dir: Dir = Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? 1 : 3) : dy > 0 ? 2 : 0;
      events.push({ type: 'song' });
      if (enter(dir, 'song')) settle(dir);
    }
    if (c.gust && s.turn % c.gust.every === 0) {
      const dir = c.gust.dirs[(s.turn / c.gust.every - 1) % c.gust.dirs.length];
      events.push({ type: 'gust', dir });
      if (enter(dir, 'gust')) settle(dir);
    }
    if (c.stalker && s.status === 'sailing' && s.turn % c.stalker.every === 0) {
      s.stalker = huntStep(c, s.stalker, here());
      events.push({ type: 'stalker', cell: s.stalker });
      if (s.stalker === here()) {
        caught('stalker');
        s.stalker = c.stalker.y * w + c.stalker.x;
      }
    }
    if (c.pursuer && pursuerCell(c, s) === here()) caught('pursuer');
    if (c.sentries) {
      const mate = c.companion ? companionCell(s) : -1;
      for (let i = 0; i < c.sentries.length; i++) {
        const { lit } = sentryAt(c, i, s.turn);
        if (lit.includes(here()) || lit.includes(mate)) caught('sentry');
      }
    }
    if (fireAt(c, s.turn).has(here())) caught('fire');
    if (c.lightning && s.turn % c.lightning === 0) events.push({ type: 'lightning' });
    arrived();
  }
  if (s.status === 'lost') events.push({ type: 'lost' });
  return { state: s, events };
}

/** The black ship retraces the trail one cell a turn, `delay` turns after you left. */
export function pursuerCell(c: Chart, s: SailState): number {
  if (!c.pursuer) return -1;
  const i = s.turn - c.pursuer.delay;
  return i < 0 ? -1 : s.trail[Math.min(i, s.trail.length - 1)];
}

/** Whoever walks behind you stands on the last distinct cell you left. */
export function companionCell(s: SailState): number {
  const here = s.trail[s.trail.length - 1];
  for (let i = s.trail.length - 2; i >= 0; i--) if (s.trail[i] !== here) return s.trail[i];
  return here;
}

export function starsFor(c: Chart, s: SailState): { harbour: boolean; fragments: boolean; unbroken: boolean } {
  return {
    harbour: s.status === 'won',
    fragments: s.status === 'won' && s.collected.length === fragmentCells(c).length,
    unbroken: s.status === 'won' && s.damageTaken === 0,
  };
}
