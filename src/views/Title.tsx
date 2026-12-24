import { sceneArt } from '../content/art';
import emblem from '../art/emblem.webp';
import { play } from '../audio/audio';
import { useStore } from '../state/store';
import { Backdrop } from './Backdrop';

export function Title({ onSettings }: { onSettings: () => void }) {
  const { seen, go, ending } = useStore();
  const started = seen.includes('prologue');
  return (
    <main className="title">
      <Backdrop src={sceneArt(ending === 'home' ? 'epilogue' : 'title')} motes="ember" dim={0.45} />
      <div className="title-in">
        <img src={emblem} alt="" className="title-emblem" />
        <h1>The Fading Atlas</h1>
        <p>An old sailor redraws the seas he is forgetting.</p>
        <button className="btn btn--gold btn--big" onClick={() => { play('page'); go(started ? { at: 'atlas' } : { at: 'scene', scene: 'prologue' }); }}>{started ? 'Continue' : 'Begin'}</button>
        <button className="link link--light" onClick={onSettings}>Settings</button>
      </div>
    </main>
  );
}
