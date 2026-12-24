import type { CSSProperties } from 'react';
import { coinArt, sceneArt } from '../content/art';
import { CHAPTERS } from '../content/story';
import { LEVELS } from '../content/levels';
import { play } from '../audio/audio';
import { chapterUnlocked, countStars, currentLevelId, restored, useStore } from '../state/store';
import { Book, Gear, Owl, Star } from '../ui/icons';

/** Where each voyage sits on the sheet, in percent. The seventh is the gap in the sea. */
const PLACES = [[17, 71], [37, 34], [58, 72], [62, 24], [86, 27], [86, 73]];
const GAP = [38.500, 72];

export function Atlas({ onSettings }: { onSettings: () => void }) {
  const { progress, openChapter, go, ending } = useStore();
  const stars = LEVELS.reduce((n, l) => n + countStars(progress[l.id] ?? 0), 0);
  const current = Number((currentLevelId(progress) ?? '7').split('-')[0]);
  const last = chapterUnlocked(progress, 7);
  const enter = (n: number) => { play('page'); openChapter(n); };
  return (
    <main className="atlas">
      <header className="bar">
        <button className="btn btn--icon" onClick={onSettings} aria-label="Settings"><Gear /></button>
        <h1>The Navigation Wing</h1>
        <span className="bar-stars" aria-label={`${stars} of ${LEVELS.length * 3} stars`}><Star /> {stars}<small>/{LEVELS.length * 3}</small></span>
        <button className="btn btn--icon" onClick={() => go({ at: 'journal' })} aria-label="Journal"><Book /></button>
      </header>
      <div className="atlas-sheet">
        <svg className="atlas-route" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {PLACES.slice(0, -1).map(([x, y], i) => {
            const [a, b] = PLACES[i + 1];
            return <path key={i} vectorEffect="non-scaling-stroke" className={chapterUnlocked(progress, i + 2) ? 'is-sailed' : ''} d={`M${x} ${y} C${x + 9} ${y - 12} ${a - 9} ${b + 12} ${a} ${b}`} />;
          })}
        </svg>
        {CHAPTERS.slice(0, 6).map((c, i) => {
          const n = i + 1, open = chapterUnlocked(progress, n), done = restored(progress, n);
          return (
            <button key={n} className={`place${open ? '' : ' is-locked'}${current === n ? ' is-current' : ''}`} disabled={!open} onClick={() => enter(n)}
              style={{ '--x': `${PLACES[i][0]}%`, '--y': `${PLACES[i][1]}%`, '--done': done } as CSSProperties}>
              <span className="place-art"><img src={sceneArt(`map${n}`)} alt="" /></span>
              <span className="place-coin"><img src={coinArt(n)} alt="" /></span>
              <span className="place-name">{c.name}<small>{open ? `${c.voyage} · ${Math.round(done * 7)} of 7` : 'Not yet remembered'}</small></span>
            </button>
          );
        })}
        <button className={`gap${last ? ' is-open' : ''}`} disabled={!last} onClick={() => enter(7)} style={{ '--x': `${GAP[0]}%`, '--y': `${GAP[1]}%` } as CSSProperties}>
          <Owl />{last && <span>{ending === 'home' ? 'Home' : 'The Unmarked Sea'}</span>}
          {!last && <span className="sr">A blank patch of sea</span>}
        </button>
      </div>
    </main>
  );
}
