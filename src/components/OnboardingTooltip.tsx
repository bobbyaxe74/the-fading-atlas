// Contextual, just-in-time onboarding tooltip — a.i./plan/onboarding.md §1/§3.
// Shown once per flagId, ever (tracked in SaveData.tutorialFlagsShown),
// skippable with a single tap anywhere.

import { useGameStore } from '../state/gameStore';

type Props = {
  flagId: string;
  text: string;
};

export function OnboardingTooltip({ flagId, text }: Props) {
  const shown = useGameStore((s) => s.tutorialFlagsShown.includes(flagId));
  const markTutorialShown = useGameStore((s) => s.markTutorialShown);

  if (shown) return null;

  return (
    <div className="tooltip-overlay" onClick={() => markTutorialShown(flagId)}>
      <div className="tooltip-card">
        <p>{text}</p>
        <span className="tooltip-dismiss-hint">tap to continue</span>
      </div>
    </div>
  );
}
