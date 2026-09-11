// Map Level-Select — a.i./plan/hub-and-map-select-ui.md §3.4.
// Bonus side-story node styled per §4: a small scroll icon past Level 10,
// unlocked automatically once Level 10 clears (same linear-unlock rule).

import { useState } from 'react';
import { getMapLevels } from '../content/allLevels';
import { MAPS } from '../content/mapMeta';
import { getMapAtmosphere } from '../content/mapArt';
import { isLevelUnlockedInMap, useGameStore } from '../state/gameStore';
import { SettingsModal } from '../components/SettingsModal';
import bonusScroll from '../assets/chrome/bonus-scroll.jpg';

export function LevelSelectScreen() {
  const map = useGameStore((s) => s.currentMapNumber);
  const levelProgress = useGameStore((s) => s.levelProgress);
  const startLevel = useGameStore((s) => s.startLevel);
  const goToHub = useGameStore((s) => s.goToHub);
  const goToArchive = useGameStore((s) => s.goToArchive);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const levels = getMapLevels(map);
  const mapInfo = MAPS.find((m) => m.number === map)!;
  const clearedCount = levels.filter((l) => (levelProgress[l.id]?.bestStars ?? 0) >= 1).length;
  const restorationPct = Math.round((clearedCount / levels.length) * 100);
  const atmosphere = getMapAtmosphere(map);

  return (
    <div
      className="level-select"
      style={
        atmosphere
          ? {
              backgroundImage: `linear-gradient(rgba(237, 226, 201, 0.82), rgba(237, 226, 201, 0.96) 340px), url(${atmosphere})`,
            }
          : undefined
      }
    >
      <div className="level-select-topbar">
        <div className="topbar-left">
          <button className="settings-gear" onClick={() => setSettingsOpen(true)} aria-label="Settings">
            ⚙
          </button>
          <button className="leave-button" onClick={goToHub}>
            ‹ Atlas
          </button>
        </div>
        <span className="map-name">{mapInfo.name}</span>
        <button className="leave-button" onClick={goToArchive}>
          Archive
        </button>
      </div>
      <p className="restoration-pct">{restorationPct}% restored</p>
      {settingsOpen && <SettingsModal onClose={() => setSettingsOpen(false)} />}

      <div className="path">
        {levels.map((level, index) => {
          const unlocked = isLevelUnlockedInMap(levelProgress, map, index);
          const progress = levelProgress[level.id];
          const stars = progress?.bestStars ?? 0;
          const completed = unlocked && stars >= 1;
          const isCurrent = unlocked && !completed;

          let nodeState: 'locked' | 'current' | 'completed' = 'locked';
          if (completed) nodeState = 'completed';
          else if (isCurrent) nodeState = 'current';

          const side = index % 2 === 0 ? 'left' : 'right';

          const isBonus = level.index === 'bonus';
          const label = isBonus ? 'Bonus' : String(level.index);

          return (
            <div key={level.id} className={`path-row path-row--${side}`}>
              <button
                className={`level-node level-node--${nodeState} ${
                  level.isKeyMemory ? 'level-node--key-memory' : ''
                } ${isBonus ? 'level-node--bonus' : ''}`}
                disabled={!unlocked}
                onClick={() => unlocked && startLevel(level.id)}
                aria-label={`${label}${completed ? `, ${stars} of 3 stars` : unlocked ? ', playable' : ', locked'}`}
              >
                <span className="level-node-index">
                  {isBonus ? <img src={bonusScroll} alt="" className="level-node-icon" /> : label}
                </span>
                {completed && (
                  <span className="level-node-stars">
                    {'★'.repeat(stars)}
                    {'☆'.repeat(3 - stars)}
                  </span>
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
