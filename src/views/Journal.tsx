import { faceArt } from '../content/art';
import { chapterLevels } from '../content/levels';
import { CHAPTERS } from '../content/story';
import { VERSES } from '../content/verses';
import { playWind } from '../audio/audio';
import { chapterUnlocked, isCleared, useStore, versesLearned } from '../state/store';
import { Back } from '../ui/icons';
import { WIND_NAMES } from '../ui/Winds';

const CREW: [string, string, string, number][] = [
  ['thaddeus', 'Thaddeus', 'Pilot. Can read any coast he has seen once. Used to be able to.', 1],
  ['aristandros', 'Aristandros', 'Captain. One eye. Always one more voyage.', 1],
  ['nikandra', 'Nikandra', 'Left a temple for telling the truth in it. Wears an owl’s feather.', 1],
  ['podarkes', 'Podarkes, the Bear', 'Lead oar. Never checks your work.', 1],
];

export function Journal() {
  const { progress, go } = useStore();
  const verses = versesLearned(progress);
  const hum = (n: number) => VERSES[n].forEach((d, i) => setTimeout(() => playWind(d), i * 420));
  return (
    <main className="journal">
      <header className="bar">
        <button className="btn btn--icon" onClick={() => go({ at: 'atlas' })} aria-label="Back to the atlas"><Back /></button>
        <h1>What he has so far</h1>
      </header>
      <div className="pages paper">
        <section className="crew">{CREW.map(([k, n, t]) => <figure key={k}><img src={faceArt(k)} alt="" /><figcaption><b>{n}</b>{t}</figcaption></figure>)}</section>
        <section>
          <h2>The tide-song</h2>
          {verses === 0 && <p>There was a tune. It’ll come back.</p>}
          <ol className="verses">{VERSES.slice(0, verses).map((v, n) => <li key={n}><button className="link" onClick={() => hum(n)}>Hum it</button>{v.map((d, i) => <abbr key={i} title={WIND_NAMES[d]}>{WIND_NAMES[d][0]}</abbr>)}</li>)}</ol>
        </section>
        {CHAPTERS.map((c, i) => chapterUnlocked(progress, i + 1) && (
          <section key={c.name}>
            <h2>{c.name}<small>{c.age}</small></h2>
            {chapterLevels(i + 1).map((l, k) => isCleared(progress, l.id) && <p key={l.id}>{c.beats[k].before} {c.beats[k].after}</p>)}
          </section>
        ))}
      </div>
    </main>
  );
}
