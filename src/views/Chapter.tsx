import { useState, type CSSProperties } from 'react';
import { sceneArt } from '../content/art';
import seal from '../art/seal.webp';
import { chapterLevels, type Level } from '../content/levels';
import { CHAPTERS } from '../content/story';
import { THEMES } from '../content/theme';
import { play } from '../audio/audio';
import { countStars, isCleared, isUnlocked, restored, useStore } from '../state/store';
import { Back, Gear, Star } from '../ui/icons';
import { Backdrop } from './Backdrop';

const MODE: Record<Level['mode'], string> = { sail: 'Sail the chart', relics: 'What the sea kept', stars: 'Read the sky', song: 'The tide-song' };
const WIDE = [[7, 66], [21, 34], [35, 62], [49, 30], [63, 60], [77, 30], [91, 56]];
const TALL = [[24, 91], [68, 79], [30, 66], [72, 53], [30, 40], [70, 27], [40, 12]];

export function Chapter({ chapter, onSettings }: { chapter: number; onSettings: () => void }) {
  const { progress, play: start, go } = useStore();
  const story = CHAPTERS[chapter - 1];
  const levels = chapterLevels(chapter);
  const next = levels.findIndex((l) => !isCleared(progress, l.id));
  const [pick, setPick] = useState(next < 0 ? 0 : next);
  const l = levels[pick], beat = story.beats[pick];
  const mask = progress[l.id] ?? 0;
  const at = (pts: number[][], i: number) => (levels.length === 7 ? pts[i] : pts[[1, 3, 5][i]]);
  const path = (pts: number[][]) => levels.map((_, i) => { const [x, y] = at(pts, i); if (!i) return `M${x} ${y}`; const [a, b] = at(pts, i - 1); return `S${(a + x) / 2 + (y - b) * 0.1} ${(y + b) / 2} ${x} ${y}`; }).join(' ');
  const route = (pts: number[][], cls: string) => (
    <svg className={`route ${cls}`} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d={path(pts)} vectorEffect="non-scaling-stroke" /></svg>
  );
  return (
    <main className="chapter">
      <Backdrop src={sceneArt(THEMES[chapter - 1].scene)} motes={THEMES[chapter - 1].weather} dim={0.34} colour={0.25 + 0.75 * restored(progress, chapter)} />
      <header className="bar">
        <button className="btn btn--icon" onClick={() => go({ at: 'atlas' })} aria-label="Back to the atlas"><Back /></button>
        <h1>{story.name}<small>{story.age}</small></h1>
        <button className="btn btn--icon" onClick={onSettings} aria-label="Settings"><Gear /></button>
      </header>
      <div className="nodes">
        {route(WIDE, 'route--wide')}{route(TALL, 'route--tall')}
        {levels.map((x, i) => {
          const open = isUnlocked(progress, x.id), [wx, wy] = at(WIDE, i), [tx, ty] = at(TALL, i), stars = countStars(progress[x.id] ?? 0);
          return (
            <button key={x.id} disabled={!open} onClick={() => { setPick(i); play('flip'); }} aria-label={`${i + 1}. ${story.beats[i].title}${open ? `, ${stars} of 3 stars` : ', locked'}`} aria-pressed={i === pick}
              className={`node${x.key ? ' node--key' : ''}${open ? '' : ' is-locked'}${i === pick ? ' is-picked' : ''}${i === next ? ' is-next' : ''}`}
              style={{ '--wx': `${wx}%`, '--wy': `${wy}%`, '--tx': `${tx}%`, '--ty': `${ty}%` } as CSSProperties}>
              {x.key ? <img src={seal} alt="" /> : <b>{i + 1}</b>}
              <span className="node-stars">{[1, 2, 3].map((k) => <Star key={k} className={`ico${k <= stars ? ' is-on' : ''}`} />)}</span>
            </button>
          );
        })}
      </div>
      <section className="brief paper">
        <div>
          <h2>{beat.title}<small>{MODE[l.mode]}</small></h2>
          <p>{isCleared(progress, l.id) ? beat.after : beat.before}</p>
        </div>
        <button className="btn btn--gold btn--big" onClick={() => { play('page'); start(l.id); }}>{mask ? 'Remember again' : 'Remember'}</button>
      </section>
    </main>
  );
}
