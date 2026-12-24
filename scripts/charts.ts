/**
 * Draws the sailing charts and writes them to src/content/charts/chapter-N.json.
 *
 *   node scripts/charts.ts 1 2     regenerate chapters 1 and 2
 *
 * Candidates are random; the solver keeps only charts that can be finished
 * with every fragment and no damage, and the scorer keeps the tensest of them.
 * The output is plain ASCII, so charts can also be edited by hand:
 * scripts/check.ts will say if an edit broke one.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { makeRng, randInt, shuffle, type Rng } from '../src/engine/rng.ts';
import { breakersAround, cellAt, DX, DY, findCell, initialState, step, type Chart, type Dir } from '../src/engine/sail.ts';
import { solve } from '../src/engine/solver.ts';
import { VERSES } from '../src/content/verses.ts';

type Spec = {
  id: string; w: number; h: number; rocks: number; land?: number; walls?: number; streams?: number; ice?: number;
  len: [number, number]; singer?: number; gust?: { every: number; dirs: Dir[] }; stalker?: number; pursuer?: number;
  sentries?: number; companion?: boolean; fire?: number; lightning?: number; ring?: boolean;
};

const SPECS: Record<number, Spec[]> = {
  1: [
    { id: '1-1', w: 6, h: 7, rocks: 9, land: 3, len: [9, 15] },
    { id: '1-3', w: 7, h: 8, rocks: 15, land: 4, len: [13, 21] },
    { id: '1-5', w: 7, h: 8, rocks: 12, land: 4, singer: 4, len: [13, 23] },
    { id: '1-7', w: 7, h: 9, rocks: 16, land: 4, singer: 3, len: [15, 27] },
  ],
  2: [
    { id: '2-1', w: 7, h: 8, rocks: 10, land: 5, streams: 3, len: [10, 20] },
    { id: '2-3', w: 7, h: 9, rocks: 14, land: 5, streams: 4, len: [13, 24] },
    { id: '2-5', w: 8, h: 9, rocks: 17, land: 6, streams: 5, len: [15, 28] },
    { id: '2-7', w: 8, h: 9, rocks: 15, land: 5, streams: 3, pursuer: 3, len: [16, 30] },
  ],
  3: [
    { id: '3-1', w: 7, h: 8, rocks: 10, land: 5, ice: 12, len: [9, 20] },
    { id: '3-3', w: 7, h: 9, rocks: 13, land: 5, ice: 17, len: [11, 24] },
    { id: '3-5', w: 8, h: 9, rocks: 16, land: 6, ice: 21, len: [13, 28] },
    { id: '3-7', w: 8, h: 9, rocks: 14, land: 5, ice: 14, gust: { every: 4, dirs: [1, 3] }, len: [14, 30] },
  ],
  4: [
    { id: '4-1', w: 7, h: 9, rocks: 3, walls: 19, len: [13, 26] },
    { id: '4-3', w: 7, h: 9, rocks: 4, walls: 17, stalker: 3, len: [13, 28] },
    { id: '4-5', w: 9, h: 9, rocks: 6, walls: 23, stalker: 2, len: [15, 32] },
    { id: '4-7', w: 9, h: 9, rocks: 5, walls: 21, stalker: 2, ring: true, len: [18, 40] },
  ],
  5: [
    { id: '5-1', w: 7, h: 9, rocks: 14, land: 4, gust: { every: 4, dirs: [1] }, lightning: 5, len: [13, 26] },
    { id: '5-3', w: 8, h: 9, rocks: 16, land: 4, gust: { every: 4, dirs: [1, 2, 3, 0] }, lightning: 6, len: [15, 28] },
    { id: '5-5', w: 8, h: 9, rocks: 17, land: 4, streams: 3, gust: { every: 4, dirs: [3, 1] }, lightning: 6, len: [15, 30] },
    { id: '5-7', w: 8, h: 10, rocks: 16, land: 4, streams: 2, gust: { every: 3, dirs: [1, 0, 3, 0] }, lightning: 7, len: [14, 34] },
  ],
  6: [
    { id: '6-1', w: 7, h: 9, rocks: 13, land: 4, sentries: 1, len: [13, 28] },
    { id: '6-3', w: 8, h: 9, rocks: 15, land: 5, sentries: 2, len: [15, 32] },
    { id: '6-5', w: 9, h: 9, rocks: 19, land: 5, sentries: 3, len: [16, 36] },
    { id: '6-7', w: 9, h: 10, rocks: 18, land: 5, sentries: 3, companion: true, len: [17, 40] },
  ],
  7: [{ id: '7-1', w: 8, h: 9, rocks: 3, walls: 20, fire: 3, len: [12, 26] }],
};

function draw(spec: Spec, rng: Rng): Chart | null {
  const { w, h } = spec;
  const g = Array.from({ length: h }, () => Array<string>(w).fill('.'));
  const free = (x: number, y: number) => g[y]?.[x] === '.';
  const pick = () => { for (let i = 0; i < 60; i++) { const x = randInt(rng, w), y = randInt(rng, h); if (free(x, y)) return [x, y]; } return null; };
  const sx = randInt(rng, w);
  g[h - 1][sx] = 'S';
  if (spec.ring) g[h - 1][sx > 0 ? sx - 1 : 1] = 'H';
  else g[0][randInt(rng, w)] = 'H';
  const chart: Chart = { rows: [] };

  // Sentry beats first, so nothing gets built on them.
  const beats: { ax: number; ay: number; bx: number; by: number }[] = [];
  const rows = shuffle(rng, Array.from({ length: h - 4 }, (_, i) => i + 2));
  for (let i = 0; i < (spec.sentries ?? 0); i++) {
    const len = 3 + randInt(rng, 2), y = rows[i], ax = randInt(rng, w - len);
    beats.push(rng() < 0.5 ? { ax, ay: y, bx: ax + len, by: y } : { ax: ax + len, ay: y, bx: ax, by: y });
    for (let x = ax; x <= ax + len; x++) g[y][x] = 'b';
  }
  for (let i = 0, left = spec.land ?? 0; i < 20 && left > 0; i++) {
    const p = pick(); if (!p) break;
    let [x, y] = p;
    for (let k = 0; k < 3 && left > 0; k++) {
      if (free(x, y)) { g[y][x] = 'L'; left--; }
      const d = randInt(rng, 4); x += DX[d]; y += DY[d];
    }
  }
  for (let i = 0; i < (spec.streams ?? 0); i++) {
    const p = pick(); if (!p) break;
    let [x, y] = p; let d = randInt(rng, 4);
    for (let k = 0; k < 3; k++) {
      if (!free(x, y)) break;
      g[y][x] = '^>v<'[d]; x += DX[d]; y += DY[d];
      if (rng() < 0.3) d = (d + (rng() < 0.5 ? 1 : 3)) % 4;
    }
  }
  for (let left = spec.ice ?? 0, i = 0; left > 0 && i < 40; i++) {
    const p = pick(); if (!p) break;
    for (let k = 0; k < 5 && left > 0; k++) {
      const x = p[0] + (k % 3), y = p[1] + Math.floor(k / 3);
      if (free(x, y)) { g[y][x] = '~'; left--; }
    }
  }
  for (let i = 0; i < 3; i++) { const p = pick(); if (!p) return null; g[p[1]][p[0]] = '*'; }
  for (let i = 0; i < (spec.walls ?? 0); i++) { const p = pick(); if (p) g[p[1]][p[0]] = 'W'; }
  for (let i = 0; i < spec.rocks; i++) { const p = pick(); if (p) g[p[1]][p[0]] = '#'; }

  if (spec.singer) {
    // She sits on a rock at the edge of the chart.
    const x = rng() < 0.5 ? 0 : w - 1, y = 2 + randInt(rng, h - 4);
    if ('SH*'.includes(g[y][x])) return null;
    g[y][x] = 'L';
    chart.singer = { x, y, every: spec.singer };
  }
  if (spec.stalker) {
    const x = randInt(rng, w), y = randInt(rng, 3);
    if (g[y][x] !== '.') return null;
    chart.stalker = { x, y, every: spec.stalker };
  }
  if (spec.fire) {
    const cells: [number, number][] = [];
    for (let i = 0; i < 2; i++) {
      const x = randInt(rng, w), y = h - 2 + randInt(rng, 2);
      if (g[y][x] !== '.' || Math.abs(x - sx) < 2) return null;
      cells.push([x, y]);
    }
    chart.fire = { cells, every: spec.fire };
  }
  chart.rows = g.map((r) => r.join('').replaceAll('b', '.'));
  if (beats.length) chart.sentries = beats;
  if (spec.companion) chart.companion = true;
  if (spec.gust) chart.gust = spec.gust;
  if (spec.lightning) chart.lightning = spec.lightning;
  if (spec.pursuer) chart.pursuer = { delay: spec.pursuer };
  if (spec.ring) chart.mustCollect = true;
  const s = findCell(chart, 'S');
  if (breakersAround(chart, s.x, s.y) > 2) return null;
  return chart;
}

/** Tension: how many hidden hazards the clean route brushes past, and how much it turns. */
function score(c: Chart, path: ReturnType<typeof solve> & object): number {
  let s = initialState(c), tension = 0, turns = 0, holds = 0;
  path.forEach((o, i) => {
    const r = step(c, s, o);
    s = r.state;
    for (let d = 0; d < 4; d++) if ('#W'.includes(cellAt(c, s.x + DX[d], s.y + DY[d]))) tension++;
    if (i && o !== path[i - 1]) turns++;
    if (o === 'hold') holds++;
    if (r.events.some((e) => e.type === 'move' && (e.cause === 'current' || e.cause === 'ice'))) tension += 2;
  });
  return tension + turns * 1.5 - holds * 2 + path.length * 0.5;
}

function home(): Chart {
  // The course is the song; rocks close in on everything that is not the course.
  const w = 7, h = 15;
  const g = Array.from({ length: h }, () => Array<string>(w).fill('.'));
  const rng = makeRng(77);
  let x = 2, y = h - 1;
  const route = [[x, y]];
  for (const d of VERSES.flat()) { x += DX[d]; y += DY[d]; route.push([x, y]); }
  const key = new Set(route.map(([a, b]) => `${a},${b}`));
  if (key.size !== route.length) throw new Error('the song crosses itself');
  for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) if (!key.has(`${a},${b}`)) g[b][a] = rng() < 0.8 ? '#' : '.';
  g[route[0][1]][route[0][0]] = 'S';
  g[y][x] = 'H';
  for (const i of [8, 18, 24]) g[route[i][1]][route[i][0]] = '*';
  return { rows: g.map((r) => r.join('')) };
}

mkdirSync('src/content/charts', { recursive: true });
for (const n of process.argv.slice(2).map(Number)) {
  const out: Record<string, Chart> = {};
  for (const [i, spec] of SPECS[n].entries()) {
    const rng = makeRng(n * 1000 + i * 17 + 5);
    let best: Chart | null = null, bestScore = -1, found = 0, bestLen = 0;
    const t0 = Date.now();
    for (let k = 0; k < 6000 && found < 60 && Date.now() - t0 < 5000; k++) {
      const c = draw(spec, rng);
      if (!c) continue;
      const path = solve(c, true, 30_000);
      if (!path || path.length < spec.len[0] || path.length > spec.len[1]) continue;
      found++;
      const sc = score(c, path);
      if (sc > bestScore) { best = c; bestScore = sc; bestLen = path.length; }
    }
    if (!best) throw new Error(`no chart for ${spec.id}`);
    out[spec.id] = best;
    console.log(`${spec.id}  ${found} candidates, clean route ${bestLen}, score ${bestScore}`);
  }
  if (n === 7) out['7-3'] = home();
  writeFileSync(`src/content/charts/chapter-${n}.json`, JSON.stringify(out, null, 1) + '\n');
}
