/** Proves every chart is well formed and can be finished with full stars.  node scripts/check.ts [chapter...] */
import { readFileSync } from 'node:fs';
import { step, initialState, starsFor, type Chart } from '../src/engine/sail.ts';
import { chartProblems, solve } from '../src/engine/solver.ts';

const chapters = process.argv.length > 2 ? process.argv.slice(2).map(Number) : [1, 2, 3, 4, 5, 6, 7];
let bad = 0;
for (const n of chapters) {
  const charts = JSON.parse(readFileSync(`src/content/charts/chapter-${n}.json`, 'utf8')) as Record<string, Chart>;
  for (const [id, chart] of Object.entries(charts)) {
    const problems = chartProblems(chart);
    const path = problems.length ? null : solve(chart);
    if (!problems.length && !path) problems.push('no undamaged route with every fragment');
    if (path) {
      // Replay the answer: the engine must agree with the solver.
      let s = initialState(chart);
      for (const o of path) s = step(chart, s, o).state;
      const stars = starsFor(chart, s);
      if (!stars.harbour || !stars.fragments || !stars.unbroken) problems.push('replay disagrees with solver');
    }
    if (problems.length) bad++;
    console.log(`${problems.length ? 'BAD ' : 'ok  '}${id}  ${problems.join('; ') || `${path!.length} turns`}`);
  }
}
process.exit(bad ? 1 : 0);
