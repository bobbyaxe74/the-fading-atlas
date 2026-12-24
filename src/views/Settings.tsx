import { useEffect, useRef, useState } from 'react';
import { setVolumes } from '../audio/audio';
import { useStore } from '../state/store';

export function SettingsDialog({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const { settings, set, reset } = useStore();
  const [asking, setAsking] = useState(false);
  useEffect(() => { ref.current?.showModal(); }, []);
  const volume = (k: 'music' | 'sfx') => (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = Number(e.target.value);
    set({ [k]: v });
    setVolumes(k === 'music' ? v : settings.music, k === 'sfx' ? v : settings.sfx);
  };
  const toggle = (k: 'calm' | 'unhurried' | 'bigText', name: string, note: string) => (
    <label className="set-row">
      <span>{name}<small>{note}</small></span>
      <input type="checkbox" checked={settings[k]} onChange={(e) => set({ [k]: e.target.checked })} />
    </label>
  );
  return (
    <dialog ref={ref} className="sheet" onClose={onClose} onClick={(e) => { if (e.target === ref.current) ref.current?.close(); }}>
      <div className="sheet-in">
        <h2>Settings</h2>
        <label className="set-row"><span>Music and sea</span><input type="range" min="0" max="1" step="0.05" value={settings.music} onChange={volume('music')} /></label>
        <label className="set-row"><span>Sounds</span><input type="range" min="0" max="1" step="0.05" value={settings.sfx} onChange={volume('sfx')} /></label>
        {toggle('unhurried', 'Take my time', 'Charts and stars wait until you say you’re ready')}
        {toggle('calm', 'Reduce motion', 'No weather, shaking or bright lightning')}
        {toggle('bigText', 'Larger text', 'For the story and the buttons')}
        {asking ? (
          <div className="set-row set-row--warn"><span>Erase every star and start again?</span><span><button className="btn" onClick={() => setAsking(false)}>Keep</button> <button className="btn btn--red" onClick={() => { reset(); ref.current?.close(); }}>Erase</button></span></div>
        ) : <button className="link" onClick={() => setAsking(true)}>Erase progress</button>}
        <button className="btn btn--gold" onClick={() => ref.current?.close()}>Done</button>
      </div>
    </dialog>
  );
}
