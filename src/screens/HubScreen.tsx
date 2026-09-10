// Library of Urania Hub — a.i./plan/hub-and-map-select-ui.md §3.3.
// All six map alcoves are visible from the first visit; locked ones render
// dim rather than hidden. Shop isn't built yet (Stage 5 — nothing purchasable
// exists until then), so the nav below only carries Atlas + Archive.

import { useState } from 'react';
import { getMapLevels } from '../content/allLevels';
import { MAPS } from '../content/mapMeta';
import { isMapFullyComplete, isMapUnlocked, useGameStore } from '../state/gameStore';
import { SettingsModal } from '../components/SettingsModal';

export function HubScreen() {
  const levelProgress = useGameStore((s) => s.levelProgress);
  const goToMapLevelSelect = useGameStore((s) => s.goToMapLevelSelect);
  const goToArchive = useGameStore((s) => s.goToArchive);
  const goToEpilogue = useGameStore((s) => s.goToEpilogue);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const allComplete = ([1, 2, 3, 4, 5, 6] as const).every((m) => isMapFullyComplete(levelProgress, m));

  return (
    <div className="hub">
      <button
        className="settings-gear settings-gear--corner"
        onClick={() => setSettingsOpen(true)}
        aria-label="Settings"
      >
        ⚙
      </button>
      <h1>Library of Urania</h1>
      <p className="hub-subtitle">The Navigation Wing, restoring room by room.</p>

      <div className="alcove-grid">
        {MAPS.map((mapInfo) => {
          const unlocked = isMapUnlocked(levelProgress, mapInfo.number);
          const levels = getMapLevels(mapInfo.number);
          const clearedCount = levels.filter((l) => (levelProgress[l.id]?.bestStars ?? 0) >= 1).length;

          return (
            <button
              key={mapInfo.number}
              className={`alcove ${unlocked ? 'alcove--unlocked' : 'alcove--locked'}`}
              disabled={!unlocked}
              onClick={() => unlocked && goToMapLevelSelect(mapInfo.number)}
              aria-label={`${mapInfo.name}${unlocked ? `, ${clearedCount} of ${levels.length} restored` : ', locked'}`}
            >
              <span className="alcove-name">{mapInfo.name}</span>
              <span className="alcove-hook">{unlocked ? mapInfo.hook : 'Not yet reached.'}</span>
              {unlocked && (
                <span className="alcove-progress">
                  {clearedCount}/{levels.length}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {allComplete && (
        <button className="epilogue-link" onClick={goToEpilogue}>
          The voyage is complete — read the epilogue
        </button>
      )}

      <nav className="bottom-nav">
        <span className="bottom-nav-item bottom-nav-item--active">Atlas</span>
        <button className="bottom-nav-item" onClick={goToArchive}>
          Archive
        </button>
      </nav>

      {settingsOpen && <SettingsModal onClose={() => setSettingsOpen(false)} />}
    </div>
  );
}
