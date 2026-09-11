// The Archive — a.i./plan/hub-and-map-select-ui.md §3.10. Two tabs: Progress
// (personal completion/star tracker, not a leaderboard) and Story (fragments
// unlocked so far, grouped by map, with greyed placeholders for maps already
// in progress but not yet fully read).

import { useState } from 'react';
import { getMapLevels } from '../content/allLevels';
import { MAPS } from '../content/mapMeta';
import { isMapUnlocked, useGameStore } from '../state/gameStore';
import characterSketches from '../assets/chrome/character-sketches.jpg';

export function ArchiveScreen() {
  const [tab, setTab] = useState<'progress' | 'story'>('progress');
  const levelProgress = useGameStore((s) => s.levelProgress);
  const leaveArchive = useGameStore((s) => s.leaveArchive);
  const goToMapLevelSelect = useGameStore((s) => s.goToMapLevelSelect);

  return (
    <div className="archive">
      <div className="archive-topbar">
        <button className="leave-button" onClick={leaveArchive}>
          ‹ Back
        </button>
        <span className="level-context">The Archive</span>
        <span />
      </div>

      <div className="archive-tabs">
        <button
          className={`archive-tab ${tab === 'progress' ? 'archive-tab--active' : ''}`}
          onClick={() => setTab('progress')}
        >
          Progress
        </button>
        <button
          className={`archive-tab ${tab === 'story' ? 'archive-tab--active' : ''}`}
          onClick={() => setTab('story')}
        >
          Story
        </button>
      </div>

      {tab === 'progress' && (
        <div className="archive-progress-list">
          {MAPS.map((mapInfo) => {
            const unlocked = isMapUnlocked(levelProgress, mapInfo.number);
            const levels = getMapLevels(mapInfo.number);
            const clearedCount = levels.filter((l) => (levelProgress[l.id]?.bestStars ?? 0) >= 1).length;
            const starTotal = levels.reduce((sum, l) => sum + (levelProgress[l.id]?.bestStars ?? 0), 0);
            const maxStars = levels.length * 3;

            return (
              <button
                key={mapInfo.number}
                className="archive-progress-row"
                disabled={!unlocked}
                onClick={() => unlocked && goToMapLevelSelect(mapInfo.number)}
              >
                <span>{mapInfo.name}</span>
                <span className="archive-progress-stats">
                  {unlocked ? `${clearedCount}/${levels.length} levels · ${starTotal}/${maxStars} ★` : 'Locked'}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {tab === 'story' && (
        <div className="archive-story-list">
          <img src={characterSketches} alt="Sketches of the Alkyone's crew" className="archive-story-banner" />
          {MAPS.filter((mapInfo) => isMapUnlocked(levelProgress, mapInfo.number)).map((mapInfo) => (
            <div key={mapInfo.number} className="archive-story-group">
              <h2>{mapInfo.name}</h2>
              {getMapLevels(mapInfo.number).map((level) => {
                const read = (levelProgress[level.id]?.bestStars ?? 0) >= 1;
                return (
                  <p key={level.id} className={`archive-story-entry ${read ? '' : 'archive-story-entry--locked'}`}>
                    {read ? level.storyFragment : 'Fragment not yet recovered.'}
                  </p>
                );
              })}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
