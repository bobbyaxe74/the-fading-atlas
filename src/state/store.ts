import { create } from 'zustand';
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware';
import { del, get as idbGet, set as idbSet } from 'idb-keyval';
import { track } from '../analytics/track';
import { chapterLevels, LEVELS, levelById } from '../content/levels';

export type Settings = { music: number; sfx: number; calm: boolean; unhurried: boolean; bigText: boolean };
/** Bit 1, 2 and 4 for the three goals, so each star is kept once earned. */
export type Progress = Record<string, number>;

export type View =
  | { at: 'title' }
  | { at: 'atlas' }
  | { at: 'chapter'; chapter: number }
  | { at: 'play'; id: string; run: number }
  | { at: 'scene'; scene: SceneId }
  | { at: 'journal' };
export type SceneId = 'prologue' | 'offer' | 'ink' | 'burn' | 'home' | `open-${number}` | `close-${number}`;

type State = {
  settings: Settings;
  progress: Progress;
  seen: string[];
  ending: 'none' | 'ink' | 'home';
  view: View;
  go: (v: View) => void;
  openChapter: (n: number) => void;
  play: (id: string) => void;
  finish: (id: string, mask: number) => void;
  markSeen: (id: string) => void;
  setEnding: (e: 'ink' | 'home') => void;
  set: (s: Partial<Settings>) => void;
  reset: () => void;
};

const storage: StateStorage = {
  getItem: async (k) => (await idbGet(k)) ?? null,
  setItem: (k, v) => idbSet(k, v),
  removeItem: (k) => del(k),
};

const prefersCalm = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

export const useStore = create<State>()(
  persist(
    (set, get) => ({
      settings: { music: 0.6, sfx: 0.8, calm: prefersCalm, unhurried: false, bigText: false },
      progress: {},
      seen: [],
      ending: 'none',
      view: { at: 'title' },
      go: (view) => { track('screen_view', { screen: view.at }); set({ view }); },
      openChapter: (n) => get().go(get().seen.includes(`open-${n}`) ? { at: 'chapter', chapter: n } : { at: 'scene', scene: `open-${n}` }),
      play: (id) => {
        // The last sea is only reached through the choice.
        if (id === '7-3' && get().ending !== 'home') return get().go({ at: 'scene', scene: 'offer' });
        track('level_start', { level_id: id });
        set((s) => ({ view: { at: 'play', id, run: s.view.at === 'play' ? s.view.run + 1 : 1 } }));
      },
      finish: (id, mask) => {
        track(mask ? 'level_complete' : 'level_fail', { level_id: id, stars: countStars(mask) });
        if (mask) set((s) => ({ progress: { ...s.progress, [id]: (s.progress[id] ?? 0) | mask } }));
      },
      markSeen: (id) => set((s) => (s.seen.includes(id) ? {} : { seen: [...s.seen, id] })),
      setEnding: (ending) => set({ ending }),
      set: (p) => set((s) => ({ settings: { ...s.settings, ...p } })),
      reset: () => set({ progress: {}, seen: [], ending: 'none', view: { at: 'title' } }),
    }),
    {
      // A new key: version 1's levels don't correspond to these, and its save is left untouched.
      name: 'fading-atlas-v2',
      storage: createJSONStorage(() => storage),
      partialize: ({ settings, progress, seen, ending }) => ({ settings, progress, seen, ending }),
    },
  ),
);

export const countStars = (mask: number) => (mask & 1) + ((mask >> 1) & 1) + ((mask >> 2) & 1);
export const isCleared = (p: Progress, id: string) => ((p[id] ?? 0) & 1) === 1;
export function isUnlocked(p: Progress, id: string): boolean {
  const i = LEVELS.findIndex((l) => l.id === id);
  return i === 0 || isCleared(p, LEVELS[i - 1].id);
}
export const chapterUnlocked = (p: Progress, n: number) => isUnlocked(p, `${n}-1`);
export const chapterDone = (p: Progress, n: number) => chapterLevels(n).every((l) => isCleared(p, l.id));
/** 0 to 1: how much of a chapter's colour has come back. */
export const restored = (p: Progress, n: number) => { const l = chapterLevels(n); return l.filter((x) => isCleared(p, x.id)).length / l.length; };
export const versesLearned = (p: Progress) => [1, 2, 3, 4, 5, 6].filter((n) => isCleared(p, `${n}-6`)).length;
export const nextLevelId = (id: string) => LEVELS[LEVELS.findIndex((l) => l.id === id) + 1]?.id;
export const currentLevelId = (p: Progress) => LEVELS.find((l) => !isCleared(p, l.id))?.id;
export { levelById };

// Lets a browser test (or a curious developer) jump to any level: __atlas.store.getState().play('4-7')
if (import.meta.env.DEV && typeof window !== 'undefined') (window as unknown as Record<string, unknown>).__atlas = { store: useStore, levels: LEVELS };
