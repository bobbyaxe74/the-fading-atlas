// Level model matching a.i./plan/tech-stack.md §3 in full — all seven
// mechanics. isKeyMemory added in Stage 1 (level-blueprint.md §2 — Level 10
// is a map's Key Memory climax, except Thread Recall/Split Attention which
// replace it on Maps 4/5 only, per level-blueprint.md §5).

export type MapNumber = 1 | 2 | 3 | 4 | 5 | 6;

export type LevelMeta = {
  id: string;
  map: MapNumber;
  index: number | 'bonus';
  isKeyMemory: boolean;
  storyBeatRef: string;
  parTimeSeconds: number;
};

export type CardFlipConfig = {
  mechanic: 'card-flip-and-match';
  grid: [number, number];
  pairs: number;
  peekSeconds: number;
  // Similarity-tier art (near-duplicate silhouettes) isn't authored yet — see
  // game-type-card-flip-and-match.md §7. Tracked now so the level data model
  // matches the design; rendering currently reuses the same distinct icon set
  // regardless of this value.
  similarityTier: 'distinct' | 'similar';
};

export type NumberFlipConfig = {
  mechanic: 'number-flip-sequence';
  sets: number;
};

export type CodeRecallConfig = {
  mechanic: 'drinking-cup-match';
  slots: number; // N
  paletteColors: number; // M, > slots
  feedbackFadeSeconds: number; // 0 = no Fading Pressure (Map 1)
};

export type ConstellationConfig = {
  mechanic: 'constellation-recall';
  grid: [number, number];
  starsPerConstellation: number; // K
  constellations: number; // C
  peekSeconds: number;
  decoyFlicker: boolean;
};

export type KnotPatternConfig = {
  mechanic: 'knot-pattern';
  paletteSize: number; // P
  targetLength: number; // L
  revealPace: 'slow' | 'moderate' | 'brisk' | 'fast';
};

export type ThreadRecallConfig = {
  mechanic: 'thread-recall';
  pathLength: number; // L
};

export type SplitAttentionConfig = {
  mechanic: 'split-attention';
  trackALength: number;
  trackBPatternLength: number;
};

export type LevelConfig =
  | CardFlipConfig
  | NumberFlipConfig
  | CodeRecallConfig
  | ConstellationConfig
  | KnotPatternConfig
  | ThreadRecallConfig
  | SplitAttentionConfig;

export type Level = LevelMeta & LevelConfig & { storyFragment: string };

export type StarRating = 0 | 1 | 2 | 3;

export type LevelOutcome = {
  result: 'fail' | 'pass';
  stars: StarRating;
  finalScore: number;
  maxPossibleScore: number;
  completed: boolean;
};

// Local-only slice of SaveData (tech-stack.md §4). Stage 1 added settings +
// levelProgress; Stage 2 adds hints + tutorialFlagsShown, per
// build-mvp-road-map.md Stage 2 ("tracked locally for now").
export type Settings = {
  notifications: boolean;
  reducedMotion: boolean;
  sfxOn: boolean;
  musicVolume: number;
  sfxVolume: number;
  language: string;
};

export type LevelProgressEntry = {
  bestStars: StarRating;
  bestScore: number;
  timesAttempted: number;
};

export type LevelProgress = Record<string, LevelProgressEntry>;

// hint-system.md §3: one free hint per level per day, tracked by the ISO date
// it was last used on.
export type HintUsage = Record<string /* level id */, { freeHintUsedOn: string }>;

export type TutorialFlags = string[];
