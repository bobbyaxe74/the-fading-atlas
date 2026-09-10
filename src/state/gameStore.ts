// Game state: navigation (screen/phase) plus the SaveData slice persisted so
// far (settings, levelProgress — Stage 1; hints, tutorialFlagsShown — Stage 2,
// a.i./plan/build-mvp-road-map.md). Persisted via IndexedDB (idb-keyval).

import { create } from 'zustand';
import { persist, createJSONStorage, type StateStorage } from 'zustand/middleware';
import { get as idbGet, set as idbSet, del as idbDel } from 'idb-keyval';
import { getMapLevels, findLevel } from '../content/allLevels';
import { track } from '../analytics/track';
import type {
  HintUsage,
  LevelOutcome,
  LevelProgress,
  MapNumber,
  Settings,
  StarRating,
  TutorialFlags,
} from '../types';

const DEFAULT_SETTINGS: Settings = {
  notifications: true,
  reducedMotion: false,
  sfxOn: true,
  musicVolume: 0.8,
  sfxVolume: 0.8,
  language: 'en',
};

const idbStorage: StateStorage = {
  getItem: async (name) => (await idbGet(name)) ?? null,
  setItem: async (name, value) => idbSet(name, value),
  removeItem: async (name) => idbDel(name),
};

function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

export type Screen = 'title' | 'hub' | 'level-select' | 'gameplay' | 'archive' | 'epilogue';
export type AttemptPhase = 'playing' | 'results' | 'soft-fail';

type GameState = {
  // Persisted slice (SaveData subset).
  settings: Settings;
  levelProgress: LevelProgress;
  hints: HintUsage;
  tutorialFlagsShown: TutorialFlags;

  // Ephemeral navigation/attempt state (not persisted).
  screen: Screen;
  screenBeforeArchive: Screen;
  currentMapNumber: MapNumber;
  currentLevelId: string | null;
  attemptPhase: AttemptPhase;
  attemptKey: number;
  lastOutcome: LevelOutcome | null;
  lastOutcomeIsFirstClear: boolean;
  hintUsedThisAttempt: boolean;
  hintSignal: number;
  levelStartedAt: number | null;

  goToTitle: () => void;
  goToHub: () => void;
  goToMapLevelSelect: (map: MapNumber) => void;
  goToLevelSelect: () => void;
  goToArchive: () => void;
  leaveArchive: () => void;
  goToEpilogue: () => void;
  startLevel: (levelId: string) => void;
  finishAttempt: (outcome: LevelOutcome) => void;
  retryAttempt: () => void;
  nextLevel: () => void;
  useHint: (levelId: string) => boolean;
  markTutorialShown: (flagId: string) => void;
  setReducedMotion: (value: boolean) => void;
};

export function isLevelUnlockedInMap(
  levelProgress: LevelProgress,
  map: MapNumber,
  indexWithinMap: number,
): boolean {
  if (indexWithinMap === 0) return true;
  const mapLevels = getMapLevels(map);
  const prevLevel = mapLevels[indexWithinMap - 1];
  return (levelProgress[prevLevel.id]?.bestStars ?? 0) >= 1;
}

export function isMapUnlocked(levelProgress: LevelProgress, map: MapNumber): boolean {
  if (map === 1) return true;
  const prevMapLevels = getMapLevels((map - 1) as MapNumber);
  const keyMemory = prevMapLevels.find((l) => l.index === 10);
  return (levelProgress[keyMemory?.id ?? '']?.bestStars ?? 0) >= 1;
}

export function isMapFullyComplete(levelProgress: LevelProgress, map: MapNumber): boolean {
  return getMapLevels(map).every((l) => (levelProgress[l.id]?.bestStars ?? 0) >= 1);
}

export function hasFreeHintToday(hints: HintUsage, levelId: string): boolean {
  return hints[levelId]?.freeHintUsedOn !== todayISO();
}

export const useGameStore = create<GameState>()(
  persist(
    (set, get) => ({
      settings: DEFAULT_SETTINGS,
      levelProgress: {},
      hints: {},
      tutorialFlagsShown: [],

      screen: 'title',
      screenBeforeArchive: 'hub',
      currentMapNumber: 1,
      currentLevelId: null,
      attemptPhase: 'playing',
      attemptKey: 0,
      lastOutcome: null,
      lastOutcomeIsFirstClear: false,
      hintUsedThisAttempt: false,
      hintSignal: 0,
      levelStartedAt: null,

      goToTitle: () => {
        track('screen_view', { screen: 'title' });
        set({ screen: 'title' });
      },
      goToHub: () => {
        track('screen_view', { screen: 'hub' });
        set({ screen: 'hub', currentLevelId: null, lastOutcome: null });
      },
      goToMapLevelSelect: (map) => {
        track('screen_view', { screen: 'level-select', map });
        set({ screen: 'level-select', currentMapNumber: map, currentLevelId: null, lastOutcome: null });
      },
      goToLevelSelect: () => set({ screen: 'level-select', currentLevelId: null, lastOutcome: null }),

      goToArchive: () => {
        track('screen_view', { screen: 'archive' });
        set((state) => ({ screen: 'archive', screenBeforeArchive: state.screen }));
      },
      leaveArchive: () => set((state) => ({ screen: state.screenBeforeArchive })),
      goToEpilogue: () => {
        track('screen_view', { screen: 'epilogue' });
        set({ screen: 'epilogue' });
      },

      startLevel: (levelId) => {
        const level = findLevel(levelId);
        track('level_start', { level_id: levelId, map: level?.map, mechanic: level?.mechanic });
        set((state) => ({
          screen: 'gameplay',
          currentMapNumber: level?.map ?? state.currentMapNumber,
          currentLevelId: levelId,
          attemptPhase: 'playing',
          attemptKey: state.attemptKey + 1,
          lastOutcome: null,
          hintUsedThisAttempt: false,
          levelStartedAt: Date.now(),
        }));
      },

      finishAttempt: (outcome) =>
        set((state) => {
          const levelId = state.currentLevelId;
          if (!levelId) return { lastOutcome: outcome };
          const level = findLevel(levelId);
          const prev = state.levelProgress[levelId] ?? {
            bestStars: 0 as StarRating,
            bestScore: 0,
            timesAttempted: 0,
          };
          // hint-system.md §5: using a hint caps the attempt at 2 stars,
          // regardless of the resulting running score.
          const cappedStars = (
            state.hintUsedThisAttempt ? Math.min(outcome.stars, 2) : outcome.stars
          ) as StarRating;
          const cappedOutcome: LevelOutcome = { ...outcome, stars: cappedStars };
          const bestStars = Math.max(prev.bestStars, cappedStars) as StarRating;

          track('level_complete', {
            level_id: levelId,
            map: level?.map,
            mechanic: level?.mechanic,
            result: cappedOutcome.result,
            stars: cappedStars,
            completed: cappedOutcome.completed,
            hint_used: state.hintUsedThisAttempt,
            time_spent_seconds: state.levelStartedAt
              ? Math.round((Date.now() - state.levelStartedAt) / 1000)
              : undefined,
          });
          if (cappedOutcome.result === 'fail') {
            track('level_fail', { level_id: levelId, map: level?.map, mechanic: level?.mechanic });
          }
          if (prev.bestStars === 0 && cappedOutcome.result === 'pass' && level) {
            track('story_fragment_shown', { level_id: levelId, map: level.map });
          }
          if (prev.bestStars === 0 && bestStars >= 1 && level?.index === 10 && level.map < 6) {
            track('map_unlocked', { map: level.map + 1 });
          }

          return {
            lastOutcome: cappedOutcome,
            lastOutcomeIsFirstClear: prev.bestStars === 0,
            attemptPhase: cappedOutcome.result === 'fail' ? 'soft-fail' : 'results',
            levelProgress: {
              ...state.levelProgress,
              [levelId]: {
                bestStars,
                bestScore: Math.max(prev.bestScore, cappedOutcome.finalScore),
                timesAttempted: prev.timesAttempted + 1,
              },
            },
          };
        }),

      retryAttempt: () =>
        set((state) => ({
          attemptPhase: 'playing',
          attemptKey: state.attemptKey + 1,
          lastOutcome: null,
          hintUsedThisAttempt: false,
          levelStartedAt: Date.now(),
        })),

      nextLevel: () => {
        const state = get();
        const mapLevels = getMapLevels(state.currentMapNumber);
        const currentIndex = mapLevels.findIndex((l) => l.id === state.currentLevelId);
        const next = mapLevels[currentIndex + 1];
        if (next) state.startLevel(next.id);
      },

      // hint-system.md §3: one free hint per level per day. Additional hints
      // are rewarded-ad gated in the full design — no ad SDK exists yet
      // (that's Stage 5), so a second hint request on the same level/day is
      // simply unavailable for now rather than faked.
      useHint: (levelId) => {
        const state = get();
        if (!hasFreeHintToday(state.hints, levelId)) return false;
        track('hint_used', { level_id: levelId });
        set({
          hints: { ...state.hints, [levelId]: { freeHintUsedOn: todayISO() } },
          hintUsedThisAttempt: true,
          hintSignal: state.hintSignal + 1,
        });
        return true;
      },

      markTutorialShown: (flagId) =>
        set((state) =>
          state.tutorialFlagsShown.includes(flagId)
            ? {}
            : { tutorialFlagsShown: [...state.tutorialFlagsShown, flagId] },
        ),

      setReducedMotion: (value) =>
        set((state) => ({ settings: { ...state.settings, reducedMotion: value } })),
    }),
    {
      name: 'fading-atlas-save',
      storage: createJSONStorage(() => idbStorage),
      partialize: (state) => ({
        settings: state.settings,
        levelProgress: state.levelProgress,
        hints: state.hints,
        tutorialFlagsShown: state.tutorialFlagsShown,
      }),
    },
  ),
);
