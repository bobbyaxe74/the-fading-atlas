import { cellAt, fragmentCells, height, initialState, step, width, type Chart, type Order, type SailState } from './sail.ts';

const ORDERS: Order[] = [0, 1, 2, 3, 'hold'];
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
const lcm = (a: number, b: number) => (a / gcd(a, b)) * b;

/** Turns repeat with this period, so the solver can fold time and stay finite. */
function period(c: Chart): number {
  let p = 1;
  if (c.singer) p = lcm(p, c.singer.every);
  if (c.gust) p = lcm(p, c.gust.every * c.gust.dirs.length);
  if (c.stalker) p = lcm(p, c.stalker.every);
  for (const s of c.sentries ?? []) p = lcm(p, 2 * (Math.abs(s.bx - s.ax) + Math.abs(s.by - s.ay)));
  return p;
}

/**
 * Shortest set of orders that reaches harbour without taking any damage,
 * collecting every fragment when `all` is set. Null if there is none.
 */
export function solve(c: Chart, all = true, maxStates = 150_000, maxDepth = 60): Order[] | null {
  const need = all ? fragmentCells(c).length : 0;
  const p = period(c);
  const key = (s: SailState) => {
    let k = `${s.x},${s.y},${[...s.collected].sort((a, b) => a - b).join('.')}`;
    k += `|${c.fire ? s.turn : s.turn % p}|${s.stalker}`;
    if (c.companion) k += `|${s.trail.at(-2)}`;
    if (c.pursuer) k += `|${s.trail.slice(Math.max(0, s.turn - c.pursuer.delay)).join('.')}`;
    return k;
  };
  const start = initialState(c);
  const nodes: { s: SailState; from: number; order: Order | null; depth: number }[] = [{ s: start, from: -1, order: null, depth: 0 }];
  const seen = new Set([key(start)]);
  for (let i = 0; i < nodes.length && nodes.length < maxStates; i++) {
    if (nodes[i].depth >= maxDepth) break;
    for (const order of ORDERS) {
      const { state } = step(c, nodes[i].s, order);
      if (state === nodes[i].s || state.damageTaken > 0) continue;
      if (state.status === 'won') {
        if (state.collected.length < need) continue;
        const path: Order[] = [order];
        for (let n = i; nodes[n].order !== null; n = nodes[n].from) path.unshift(nodes[n].order!);
        return path;
      }
      const k = key(state);
      if (seen.has(k)) continue;
      seen.add(k);
      nodes.push({ s: state, from: i, order, depth: nodes[i].depth + 1 });
    }
  }
  return null;
}

/** Structural checks that would otherwise only show up as a broken level. */
export function chartProblems(c: Chart): string[] {
  const out: string[] = [];
  const w = width(c);
  if (c.rows.some((r) => r.length !== w)) out.push('rows differ in length');
  const text = c.rows.join('');
  if (/[^.#WL^>v<~*SH]/.test(text)) out.push('unknown symbol');
  for (const ch of 'SH') if (text.split(ch).length !== 2) out.push(`needs exactly one ${ch}`);
  for (const s of c.sentries ?? [])
    for (const [x, y] of [[s.ax, s.ay], [s.bx, s.by]])
      if (x < 0 || y < 0 || x >= w || y >= height(c) || 'LW#X'.includes(cellAt(c, x, y))) out.push('sentry off its beat');
  return out;
}
