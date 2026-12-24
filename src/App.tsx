import { useEffect, useState } from 'react';
import { setAmbience, setMuted, setVolumes, unlockAudio } from './audio/audio';
import { HOME_THEME, THEMES } from './content/theme';
import { levelById, useStore, versesLearned } from './state/store';
import { Atlas } from './views/Atlas';
import { Chapter } from './views/Chapter';
import { Journal } from './views/Journal';
import { Play } from './views/Play';
import { Scene } from './views/Scene';
import { SettingsDialog } from './views/Settings';
import { Title } from './views/Title';
import './styles.css';

export default function App() {
  const [ready, setReady] = useState(useStore.persist.hasHydrated());
  const { view, settings, progress } = useStore();
  const [showSettings, setShowSettings] = useState(false);
  useEffect(() => useStore.persist.onFinishHydration(() => setReady(true)), []);

  const chapter = view.at === 'chapter' ? view.chapter : view.at === 'play' ? levelById(view.id)!.chapter : 0;
  const bed = chapter ? (view.at === 'play' && view.id === '7-3' ? HOME_THEME : THEMES[chapter - 1]).weather : 'library';
  const verses = versesLearned(progress);
  useEffect(() => {
    const wake = () => { unlockAudio(); setVolumes(settings.music, settings.sfx); setAmbience(bed, verses); };
    // Before the first gesture this only takes effect once one arrives.
    if (navigator.userActivation?.hasBeenActive) wake();
    addEventListener('pointerdown', wake, { once: true });
    addEventListener('keydown', wake, { once: true });
    return () => { removeEventListener('pointerdown', wake); removeEventListener('keydown', wake); };
  }, [bed, verses, settings.music, settings.sfx]);
  useEffect(() => {
    const vis = () => setMuted(document.hidden);
    document.addEventListener('visibilitychange', vis);
    return () => document.removeEventListener('visibilitychange', vis);
  }, []);

  if (!ready) return null;
  const open = () => setShowSettings(true);
  return (
    <div className={`app${settings.calm ? ' calm' : ''}${settings.bigText ? ' big' : ''}`}>
      {view.at === 'title' && <Title onSettings={open} />}
      {view.at === 'atlas' && <Atlas onSettings={open} />}
      {view.at === 'chapter' && <Chapter key={view.chapter} chapter={view.chapter} onSettings={open} />}
      {view.at === 'play' && <Play key={`${view.id}-${view.run}`} id={view.id} run={view.run} onSettings={open} />}
      {view.at === 'scene' && <Scene key={view.scene} scene={view.scene} />}
      {view.at === 'journal' && <Journal />}
      {showSettings && <SettingsDialog onClose={() => setShowSettings(false)} />}
    </div>
  );
}
