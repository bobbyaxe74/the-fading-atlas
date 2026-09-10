// Title Screen — a.i./plan/hub-and-map-select-ui.md §3.2.
// Illustrated scene is a placeholder (real art direction is Stage 4 polish);
// structure — logo, single "Restore" verb, no Community equivalent — is real.
// Leads into the Library Hub (§2's flow diagram), not straight into a map.

import { useState } from 'react';
import { useGameStore } from '../state/gameStore';
import { SettingsModal } from '../components/SettingsModal';

export function TitleScreen() {
  const goToHub = useGameStore((s) => s.goToHub);
  const [settingsOpen, setSettingsOpen] = useState(false);

  return (
    <div className="title-screen">
      <button
        className="settings-gear settings-gear--corner"
        onClick={() => setSettingsOpen(true)}
        aria-label="Settings"
      >
        ⚙
      </button>
      <div className="title-scene">
        <h1>The Fading Atlas</h1>
        <p className="title-tagline">The Navigation Wing, before its restoration.</p>
      </div>
      <button className="restore-button" onClick={goToHub}>
        Restore
      </button>
      {settingsOpen && <SettingsModal onClose={() => setSettingsOpen(false)} />}
    </div>
  );
}
