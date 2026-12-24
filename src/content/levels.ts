import type { Chart, Dir } from '../engine/sail';
import ch1 from './charts/chapter-1.json';
import ch2 from './charts/chapter-2.json';
import ch3 from './charts/chapter-3.json';
import ch4 from './charts/chapter-4.json';
import ch5 from './charts/chapter-5.json';
import ch6 from './charts/chapter-6.json';
import ch7 from './charts/chapter-7.json';
import { VERSES } from './verses';

export type SailLevel = { mode: 'sail'; chart: Chart; study: number; lanterns: number; tip?: string; home?: boolean };
/** Match groups of `of`; every `shift` misses one row slides along by a place. */
export type RelicsLevel = { mode: 'relics'; icons: string[]; of: 2 | 3; cols: number; peek: number; turns: number; par: number; shift: number; tip?: string };
export type StarsLevel = { mode: 'stars'; figures: string[]; seconds: number; decoys: number; turn: number; tip?: string };
export type SongRound = { notes: Dir[]; backwards?: boolean; verse?: number };
export type SongLevel = { mode: 'song'; rounds: SongRound[]; tempo: number; tip?: string };

export type Level = { id: string; chapter: number; index: number; key: boolean } & (SailLevel | RelicsLevel | StarsLevel | SongLevel);

const CHARTS = { ...ch1, ...ch2, ...ch3, ...ch4, ...ch5, ...ch6, ...ch7 } as unknown as Record<string, Chart>;

const ICONS: string[][] = [
  ['anchor', 'gull', 'net', 'shell', 'rope', 'boat', 'compass', 'key'],
  ['wheat', 'reeds', 'yoke', 'amphora', 'leaf', 'wheel', 'ingot', 'basket'],
  ['cairn', 'goat', 'pick', 'storm', 'pine', 'ladder', 'fire', 'waystone'],
  ['axe', 'ash', 'thread', 'horn', 'obsidian', 'column', 'volcano', 'plaster'],
  ['amber', 'bolt', 'trident', 'wave', 'eye', 'pelt', 'torque', 'star'],
  ['tent', 'prow', 'laurel', 'knot', 'horn', 'oar', 'shield', 'signal'],
];
const icons = (chapter: number, n: number) => ICONS[chapter - 1].slice(0, n).map((i) => `${chapter}-${i}`);

const sail = (id: string, study: number, lanterns: number, tip?: string): SailLevel & { id: string } => ({ id, mode: 'sail', chart: CHARTS[id], study, lanterns, tip });
const verse = (n: number): SongRound => ({ notes: VERSES[n - 1], verse: n });

const RAW: ((SailLevel | RelicsLevel | StarsLevel | SongLevel) & { id: string })[] = [
  sail('1-1', 12, 3, 'Study the chart, then sail it from memory once the ink fades. Tap a neighbouring square, swipe, or use the arrow keys.'),
  { id: '1-2', mode: 'relics', icons: icons(1, 6), of: 2, cols: 4, peek: 3, turns: 16, par: 10, shift: 0, tip: 'Turn over two at a time and pair them up. You only have so many turns.' },
  sail('1-3', 14, 3, '“White water” counts the reefs in the eight squares around you. When memory fails, listen for it.'),
  { id: '1-4', mode: 'stars', figures: ['sisters', 'net'], seconds: 5, decoys: 3, turn: 0, tip: 'Learn the figure. When the lines go, join the stars again by tapping one and then the next.' },
  sail('1-5', 15, 3, 'She sings every fourth turn, and you drift one square toward her. The red arrow warns you the turn before. Hold (space) lets a turn pass.'),
  { id: '1-6', mode: 'song', tempo: 640, rounds: [{ notes: [0, 1, 0] }, { notes: [0, 2, 1, 3] }, verse(1)], tip: 'Four strings, four winds. Listen, then play it back.' },
  sail('1-7', 16, 3, 'She is closer now, and sings every third turn.'),

  sail('2-1', 13, 3, 'A current carries you on in the direction it runs. Used well, it saves you turns.'),
  { id: '2-2', mode: 'relics', icons: icons(2, 8), of: 2, cols: 4, peek: 3, turns: 22, par: 14, shift: 0 },
  sail('2-3', 14, 3),
  { id: '2-4', mode: 'stars', figures: ['sickle', 'plough'], seconds: 5, decoys: 4, turn: 0 },
  sail('2-5', 16, 3),
  { id: '2-6', mode: 'song', tempo: 590, rounds: [{ notes: [1, 2, 1, 0] }, { notes: [0, 1, 3], backwards: true }, verse(1), verse(2)], tip: 'When the ring turns red, play it back from the last note to the first.' },
  sail('2-7', 16, 3, 'The black sails follow your exact wake, three turns behind. Don’t stop, and don’t cross your own path.'),

  sail('3-1', 13, 3, 'On ice you keep sliding the way you set off, until something stops you.'),
  { id: '3-2', mode: 'relics', icons: icons(3, 8), of: 2, cols: 4, peek: 3, turns: 24, par: 15, shift: 4, tip: 'The ground is moving. After every fourth miss, one row slides along by a place.' },
  sail('3-3', 15, 3),
  { id: '3-4', mode: 'stars', figures: ['cairn', 'bear'], seconds: 6, decoys: 4, turn: 60, tip: 'The night is passing. The sky will have turned by the time you draw it.' },
  sail('3-5', 16, 3),
  { id: '3-6', mode: 'song', tempo: 560, rounds: [{ notes: [2, 0, 3, 1], backwards: true }, verse(2), verse(3)] },
  sail('3-7', 17, 3, 'The wind shoves you every fourth turn: east, then west, then east.'),

  sail('4-1', 15, 3, 'Walls cost you a turn, not a wound. Draughts tell you where the floor has gone.'),
  { id: '4-2', mode: 'relics', icons: icons(4, 5), of: 3, cols: 5, peek: 4, turns: 18, par: 11, shift: 0, tip: 'Threes, now. Turn over three at a time.' },
  sail('4-3', 16, 3, 'It takes a step toward you every third turn. You can see it only when it is close.'),
  { id: '4-4', mode: 'stars', figures: ['spool', 'maze'], seconds: 7, decoys: 4, turn: 90 },
  sail('4-5', 20, 0, 'The lamp is out. What you learn now is all you’ll have.'),
  { id: '4-6', mode: 'song', tempo: 530, rounds: [{ notes: [3, 0, 1, 2, 0], backwards: true }, verse(3), verse(4)] },
  sail('4-7', 20, 3, 'The gate opens only when you have all three seals. The way out is beside the way in.'),

  sail('5-1', 13, 0, 'No lantern in this wind, but every fifth turn the lightning shows you everything.'),
  { id: '5-2', mode: 'relics', icons: icons(5, 8), of: 2, cols: 4, peek: 2, turns: 24, par: 15, shift: 3 },
  sail('5-3', 15, 0, 'The gusts go round like a dance: east, south, west, north.'),
  { id: '5-4', mode: 'stars', figures: ['wave', 'eye'], seconds: 6, decoys: 6, turn: 120 },
  sail('5-5', 16, 0),
  { id: '5-6', mode: 'song', tempo: 490, rounds: [{ notes: [0, 3, 1, 2, 1], backwards: true }, verse(4), verse(5)] },
  sail('5-7', 17, 0, 'Count the wind: east, north, west, north. Every third turn.'),

  sail('6-1', 14, 3, 'Keep out of the torchlight. Sentries walk their beat and light the ground ahead of them.'),
  { id: '6-2', mode: 'relics', icons: icons(6, 6), of: 3, cols: 6, peek: 4, turns: 24, par: 15, shift: 4 },
  sail('6-3', 16, 3),
  { id: '6-4', mode: 'stars', figures: ['laurel', 'deer'], seconds: 7, decoys: 6, turn: 150 },
  sail('6-5', 17, 3),
  { id: '6-6', mode: 'song', tempo: 470, rounds: [verse(1), verse(2), verse(3), verse(4), verse(5), verse(6)] },
  sail('6-7', 18, 3, 'She walks one step behind you. If the light touches either of you, you are seen.'),

  sail('7-1', 14, 3, 'The fire spreads every third turn. Don’t be where it’s going.'),
  { id: '7-2', mode: 'stars', figures: ['bear', 'deer', 'owl'], seconds: 7, decoys: 5, turn: 45 },
  { ...sail('7-3', 0, 0, 'There is no chart. Up is north. Hum a verse, and follow it.'), home: true },
];

export const LEVELS: Level[] = RAW.map((l) => {
  const [chapter, index] = l.id.split('-').map(Number);
  return { ...l, chapter, index, key: index === 7 || l.id === '7-3' } as Level;
});
export const chapterLevels = (chapter: number) => LEVELS.filter((l) => l.chapter === chapter);
export const levelById = (id: string) => LEVELS.find((l) => l.id === id);

/** What each mode's three stars are for, in order. */
export const STAR_GOALS: Record<Level['mode'], [string, string, string]> = {
  sail: ['Reach the beacon', 'Bring back every fragment', 'Take no damage'],
  relics: ['Match them all', 'Finish within par', 'Never turn over a relic a fourth time'],
  stars: ['Draw every figure', 'No more than one wrong line', 'No wrong lines'],
  song: ['Play every phrase', 'No more than one slip', 'No slips'],
};
