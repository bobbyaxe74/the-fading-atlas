import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { sceneArt } from '../content/art';
import { levelById, STAR_GOALS } from '../content/levels';
import { CHAPTERS } from '../content/story';
import { HOME_THEME, THEMES } from '../content/theme';
import { Relics } from '../modes/Relics';
import { Song } from '../modes/Song';
import { Stars } from '../modes/Stars';
import { play } from '../audio/audio';
import { nextLevelId, useStore } from '../state/store';
import { Back, Gear, Retry, Star } from '../ui/icons';
import { Backdrop } from './Backdrop';

// three.js is most of the download, so it arrives with the first briefing rather than the title.
const loadSail = () => import('../modes/Sail');
const Sail = lazy(() => loadSail().then((m) => ({ default: m.Sail })));

const LOST: Record<string, string> = {
  sail: 'The coastline slips. It was just here.',
  relics: 'They’re only things again. Whose were they?',
  stars: 'Cloud. Wait for it to pass.',
  song: 'You’ve lost the tune. It’s on the tip of your tongue.',
};

export function Play({ id, run, onSettings }: { id: string; run: number; onSettings: () => void }) {
  const { finish, go, play: start } = useStore();
  const level = levelById(id)!;
  const beat = CHAPTERS[level.chapter - 1].beats[level.index - 1];
  const theme = level.id === '7-3' ? HOME_THEME : THEMES[level.chapter - 1];
  // A retry goes straight back in; only the first attempt shows the briefing.
  const [stage, setStage] = useState<'brief' | 'play' | 'won' | 'lost'>(run > 1 ? 'play' : 'brief');
  const [mask, setMask] = useState(0);

  const done = useCallback((m: number) => {
    finish(id, m);
    setMask(m);
    setStage(m ? 'won' : 'lost');
  }, [finish, id]);

  useEffect(() => { void loadSail(); }, []);

  const leave = () => go({ at: 'chapter', chapter: level.chapter });
  const onward = () => {
    play('page');
    if (id === '7-3') return go({ at: 'scene', scene: 'home' });
    if (id === '7-2') return go({ at: 'scene', scene: 'offer' });
    if (level.key) return go({ at: 'scene', scene: `close-${level.chapter}` });
    // Leave the play view first so the next level counts as a first attempt.
    go({ at: 'chapter', chapter: level.chapter });
    start(nextLevelId(id)!);
  };
  useEffect(() => {
    if (stage === 'play') return;
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape' && !document.querySelector('dialog[open]')) leave(); };
    addEventListener('keydown', key);
    return () => removeEventListener('keydown', key);
  });

  const goals = STAR_GOALS[level.mode];
  return (
    <main className={`play play--${level.mode}`}>
      <Backdrop src={sceneArt(theme.scene)} dim={level.mode === 'stars' ? 0.86 : 0.5} blur={7} colour={0.7} />
      <header className="bar">
        <button className="btn btn--icon" onClick={leave} aria-label="Leave this memory"><Back /></button>
        <h1>{beat.title}<small>{CHAPTERS[level.chapter - 1].name}</small></h1>
        {stage === 'play' && <button className="btn btn--icon" onClick={() => start(id)} aria-label="Start again"><Retry /></button>}
        <button className="btn btn--icon" onClick={onSettings} aria-label="Settings"><Gear /></button>
      </header>
      {stage !== 'brief' && (
        <div className="stage" key={run} inert={stage !== 'play'}>
          {level.mode === 'sail' && <Suspense fallback={<p className="notice">Unrolling the chart…</p>}><Sail level={level} onDone={done} /></Suspense>}
          {level.mode === 'relics' && <Relics level={level} onDone={done} />}
          {level.mode === 'stars' && <Stars level={level} onDone={done} />}
          {level.mode === 'song' && <Song level={level} onDone={done} />}
        </div>
      )}
      {stage === 'brief' && (
        <section className="card paper">
          <h2>{beat.title}</h2>
          <p className="narration">{beat.before}</p>
          {level.tip && <p className="tip">{level.tip}</p>}
          <ul className="goals">{goals.map((g) => <li key={g}><Star /> {g}</li>)}</ul>
          <button className="btn btn--gold btn--big" autoFocus onClick={() => { play('page'); setStage('play'); }}>Begin</button>
        </section>
      )}
      {stage === 'won' && (
        <section className="card card--won paper">
          <div className="won-stars" aria-label="Stars earned">{[1, 2, 4].map((b, i) => <Star key={b} className={`ico${mask & b ? ' is-on' : ''} s${i}`} />)}</div>
          <p className="narration">{beat.after}</p>
          <ul className="goals">{goals.map((g, i) => <li key={g} className={mask & (1 << i) ? '' : 'is-missed'}><Star /> {g}</li>)}</ul>
          <div className="card-row">
            <button className="btn" onClick={() => start(id)}>Again</button>
            <button className="btn btn--gold btn--big" autoFocus onClick={onward}>Go on</button>
          </div>
        </section>
      )}
      {stage === 'lost' && (
        <section className="card paper">
          <h2>It’s gone</h2>
          <p className="narration">{LOST[level.mode]}</p>
          <div className="card-row">
            <button className="btn" onClick={leave}>Leave it</button>
            <button className="btn btn--gold btn--big" autoFocus onClick={() => start(id)}>Try to remember</button>
          </div>
        </section>
      )}
    </main>
  );
}
