import { useEffect, useState } from 'react';
import { useGameStore } from './state/gameStore';
import { TitleScreen } from './screens/TitleScreen';
import { HubScreen } from './screens/HubScreen';
import { LevelSelectScreen } from './screens/LevelSelectScreen';
import { GameplayShell } from './screens/GameplayShell';
import { ArchiveScreen } from './screens/ArchiveScreen';
import { EpilogueScreen } from './screens/EpilogueScreen';
import loadingEmblem from './assets/chrome/loading-emblem.jpg';
import './App.css';

function useHasHydrated() {
  const [hydrated, setHydrated] = useState(useGameStore.persist.hasHydrated());
  useEffect(() => useGameStore.persist.onFinishHydration(() => setHydrated(true)), []);
  return hydrated;
}

function App() {
  const hydrated = useHasHydrated();
  const screen = useGameStore((s) => s.screen);
  const reducedMotion = useGameStore((s) => s.settings.reducedMotion);

  if (!hydrated) {
    return (
      <div className="app-loading">
        <img src={loadingEmblem} alt="" className="loading-emblem" />
        <p>Restoring…</p>
      </div>
    );
  }

  return (
    <div className="app" data-reduced-motion={reducedMotion || undefined}>
      {screen === 'title' && <TitleScreen />}
      {screen === 'hub' && <HubScreen />}
      {screen === 'level-select' && <LevelSelectScreen />}
      {screen === 'gameplay' && <GameplayShell />}
      {screen === 'archive' && <ArchiveScreen />}
      {screen === 'epilogue' && <EpilogueScreen />}
    </div>
  );
}

export default App;
