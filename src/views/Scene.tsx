import { useCallback, useEffect, useState } from 'react';
import { faceArt, sceneArt } from '../content/art';
import { CHAPTERS, ENDING_HOME, ENDING_HOME_BEFORE, ENDING_INK, PROLOGUE, SPEAKER_NAMES, THE_OFFER, type Line, type Speaker } from '../content/story';
import type { Weather } from '../content/theme';
import { play } from '../audio/audio';
import { useStore, type SceneId } from '../state/store';
import { Owl } from '../ui/icons';
import { Backdrop } from './Backdrop';

function linesFor(scene: SceneId): Line[] {
  if (scene === 'prologue') return PROLOGUE;
  if (scene === 'offer') return THE_OFFER;
  if (scene === 'ink') return ENDING_INK;
  if (scene === 'burn') return ENDING_HOME_BEFORE;
  if (scene === 'home') return ENDING_HOME;
  const [kind, n] = scene.split('-');
  return CHAPTERS[Number(n) - 1][kind as 'open' | 'close'];
}
function setting(scene: SceneId): { art: string; motes: Weather; dim: number } {
  if (scene === 'home') return { art: 'map1', motes: 'mist', dim: 0.35 };
  if (scene === 'ink') return { art: 'epilogue', motes: 'pollen', dim: 0.4 };
  if (scene === 'prologue' || scene === 'burn' || scene === 'open-1') return { art: 'title', motes: 'ember', dim: 0.4 };
  return { art: 'hub', motes: 'pollen', dim: 0.4 };
}

/** The people we have no painting of are drawn as the mark they are remembered by. */
function Face({ who }: { who: Speaker }) {
  const src = faceArt(who);
  if (src) return <span className="face"><img src={src} alt="" /></span>;
  return <span className={`face face--mark face--${who}`}>{who === 'ione' || who === 'girl' ? <Owl /> : <b>{SPEAKER_NAMES[who].replace('The ', '')[0].toUpperCase()}</b>}</span>;
}

export function Scene({ scene }: { scene: SceneId }) {
  const { go, markSeen, openChapter, setEnding, play: start, seen } = useStore();
  const lines = linesFor(scene);
  const [i, setI] = useState(0);
  const { art, motes, dim } = setting(scene);
  const last = i === lines.length - 1;
  const choosing = scene === 'offer' && last;

  const end = useCallback(() => {
    markSeen(scene);
    if (scene === 'prologue') return openChapter(1);
    if (scene === 'ink') return go({ at: 'scene', scene: 'offer' });
    if (scene === 'burn') { setEnding('home'); return start('7-3'); }
    if (scene === 'home') return go({ at: 'title' });
    const [kind, n] = scene.split('-');
    if (kind === 'open') return go({ at: 'chapter', chapter: Number(n) });
    go({ at: 'atlas' });
  }, [scene, go, markSeen, openChapter, setEnding, start]);

  const next = useCallback(() => {
    if (choosing) return;
    play('page');
    if (last) end(); else setI((n) => n + 1);
  }, [choosing, last, end]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (document.querySelector('dialog[open]') || (e.target as HTMLElement).closest('button')) return;
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') { e.preventDefault(); next(); }
    };
    addEventListener('keydown', key);
    return () => removeEventListener('keydown', key);
  }, [next]);

  const line = lines[i];
  return (
    <main className="scene" onClick={next}>
      <Backdrop src={sceneArt(art)} motes={motes} dim={dim} />
      {(seen.includes(scene) || !choosing) && !last && <button className="link link--light scene-skip" onClick={(e) => { e.stopPropagation(); if (scene === 'offer') setI(lines.length - 1); else end(); }}>Skip</button>}
      <div className={`speech paper${line.who ? '' : ' speech--told'}`} key={i} aria-live="polite">
        {line.who && <Face who={line.who} />}
        <div>
          {line.who && <h2>{SPEAKER_NAMES[line.who]}</h2>}
          <p className="narration">{line.text}</p>
        </div>
        {choosing ? (
          <div className="choice" onClick={(e) => e.stopPropagation()}>
            <button className="btn btn--big" onClick={() => { markSeen('offer'); if (useStore.getState().ending === 'none') setEnding('ink'); go({ at: 'scene', scene: 'ink' }); }}>Draw the island</button>
            <button className="btn btn--gold btn--big" onClick={() => { markSeen('offer'); go({ at: 'scene', scene: 'burn' }); }}>Burn the sheet</button>
          </div>
        ) : <button className="speech-next" onClick={(e) => { e.stopPropagation(); next(); }}>{last ? (scene === 'home' ? 'The end' : scene === 'ink' ? 'Choose again' : 'Go on') : 'Next'}</button>}
      </div>
    </main>
  );
}
