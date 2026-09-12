// Map Level-Select — a.i./plan/hub-and-map-select-ui.md §3.4.
// Bonus side-story node styled per §4: a small scroll icon past Level 10,
// unlocked automatically once Level 10 clears (same linear-unlock rule).

import { useLayoutEffect, useRef, useState } from 'react';
import { getMapLevels } from '../content/allLevels';
import { MAPS } from '../content/mapMeta';
import { getMapAtmosphere } from '../content/mapArt';
import { isLevelUnlockedInMap, useGameStore } from '../state/gameStore';
import { SettingsModal } from '../components/SettingsModal';

export function LevelSelectScreen() {
  const map = useGameStore((s) => s.currentMapNumber);
  const levelProgress = useGameStore((s) => s.levelProgress);
  const startLevel = useGameStore((s) => s.startLevel);
  const goToHub = useGameStore((s) => s.goToHub);
  const goToArchive = useGameStore((s) => s.goToArchive);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const pathRef = useRef<HTMLDivElement>(null);
  const nodeRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [linePoints, setLinePoints] = useState<{ x: number; y: number }[]>([]);
  const [svgSize, setSvgSize] = useState({ width: 0, height: 0 });

  const levels = getMapLevels(map);
  const mapInfo = MAPS.find((m) => m.number === map)!;
  const clearedCount = levels.filter((l) => (levelProgress[l.id]?.bestStars ?? 0) >= 1).length;
  const restorationPct = Math.round((clearedCount / levels.length) * 100);
  const atmosphere = getMapAtmosphere(map);

  const nodeStates = levels.map((level, index) => {
    const unlocked = isLevelUnlockedInMap(levelProgress, map, index);
    const stars = levelProgress[level.id]?.bestStars ?? 0;
    const completed = unlocked && stars >= 1;
    const isCurrent = unlocked && !completed;
    return { unlocked, stars, completed, isCurrent };
  });

  useLayoutEffect(() => {
    function measure() {
      const container = pathRef.current;
      if (!container) return;
      const containerRect = container.getBoundingClientRect();
      const points = nodeRefs.current
        .filter((el): el is HTMLButtonElement => el !== null)
        .map((el) => {
          const r = el.getBoundingClientRect();
          return { x: r.left - containerRect.left + r.width / 2, y: r.top - containerRect.top + r.height / 2 };
        });
      setLinePoints(points);
      setSvgSize({ width: containerRect.width, height: containerRect.height });
    }
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [map, levels.length]);

  return (
    <div
      className="level-select"
      style={
        atmosphere
          ? {
              backgroundImage: `linear-gradient(rgba(237, 226, 201, 0.2), rgba(237, 226, 201, 0.55) 340px), url(${atmosphere})`,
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

      <div className="path" ref={pathRef}>
        {svgSize.width > 0 && (
          <svg className="path-line-svg" width={svgSize.width} height={svgSize.height} aria-hidden="true">
            {linePoints.slice(1).map((point, i) => {
              const from = linePoints[i];
              const traveled = nodeStates[i]?.completed;
              return (
                <line
                  key={i}
                  x1={from.x}
                  y1={from.y}
                  x2={point.x}
                  y2={point.y}
                  className={`path-line ${traveled ? 'path-line--traveled' : 'path-line--pending'}`}
                />
              );
            })}
          </svg>
        )}
        {levels.map((level, index) => {
          const { unlocked, stars, completed, isCurrent } = nodeStates[index];

          let nodeState: 'locked' | 'current' | 'completed' = 'locked';
          if (completed) nodeState = 'completed';
          else if (isCurrent) nodeState = 'current';

          const side = index % 2 === 0 ? 'left' : 'right';

          const isBonus = level.index === 'bonus';
          const label = isBonus ? 'Bonus' : String(level.index);
          const glyph = isBonus ? '✦' : label;

          return (
            <div key={level.id} className={`path-row path-row--${side}`}>
              <button
                ref={(el) => {
                  nodeRefs.current[index] = el;
                }}
                className={`level-node level-node--${nodeState} ${
                  level.isKeyMemory ? 'level-node--key-memory' : ''
                } ${isBonus ? 'level-node--bonus' : ''}`}
                disabled={!unlocked}
                onClick={() => unlocked && startLevel(level.id)}
                aria-label={`${label}${completed ? `, ${stars} of 3 stars` : unlocked ? ', playable' : ', locked'}`}
              >
                <span className="level-node-index">{glyph}</span>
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
