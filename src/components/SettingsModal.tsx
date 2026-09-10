// Settings Modal — a.i./plan/hub-and-map-select-ui.md §3.5.
// Only the reduced-motion toggle is wired up: it's the one control here with
// a real system behind it right now (build-mvp-road-map.md Stage 3's
// accessibility pass). Notifications/SFX/music/language have no subsystem
// yet (no audio engine, no i18n, no notification scheduler) — surfacing
// those toggles now would be dead chrome with nothing behind them.

import { useGameStore } from '../state/gameStore';

type Props = {
  onClose: () => void;
};

export function SettingsModal({ onClose }: Props) {
  const reducedMotion = useGameStore((s) => s.settings.reducedMotion);
  const setReducedMotion = useGameStore((s) => s.setReducedMotion);

  return (
    <div className="confirm-overlay" onClick={onClose}>
      <div className="confirm-dialog settings-dialog" onClick={(e) => e.stopPropagation()}>
        <h2>Settings</h2>
        <label className="settings-toggle-row">
          <span>Reduced motion</span>
          <input
            type="checkbox"
            checked={reducedMotion}
            onChange={(e) => setReducedMotion(e.target.checked)}
          />
        </label>
        <div className="confirm-actions">
          <button onClick={onClose}>Done</button>
        </div>
      </div>
    </div>
  );
}
