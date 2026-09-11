// Epilogue Screen — a.i./plan/hub-and-map-select-ui.md §3.6.
// "Low priority, sketched only" per spec: a quiet, non-fanfare beat, not a
// victory screen. No hard "the end" wall — the Hub stays accessible after.

import { useGameStore } from '../state/gameStore';
import epilogueScene from '../assets/chrome/epilogue-scene.jpg';

export function EpilogueScreen() {
  const goToHub = useGameStore((s) => s.goToHub);

  return (
    <div className="epilogue">
      <img src={epilogueScene} alt="" className="epilogue-scene" />
      <p className="epilogue-text">
        Six charts, restored. Six voyages, remembered whole, or as whole as memory ever
        really lets anything be.
      </p>
      <p className="epilogue-text">
        I don't know if Urania asked for this — a burned wing rebuilt by an old sailor's
        recollection rather than a cartographer's steady hand. I know it's given me back
        more of them than I expected to have left: Podarkes's laugh, Nikandra's owl feather,
        an old captain who finally stopped arguing with the sea. A ship I never got to
        properly name.
      </p>
      <p className="epilogue-text">
        The library is brighter than it was. So, some mornings, am I. I'll take it.
      </p>
      <button className="restore-button" onClick={goToHub}>
        Return to the Library
      </button>
    </div>
  );
}
