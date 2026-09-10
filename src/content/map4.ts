// Map 4 — The Ashfallen Isles ("The Drowned Labyrinth") — a.i./plan/map4-story.md,
// a.i./plan/map4-side-story-1.md. Difficulty per level-blueprint.md §3's
// "Mid escalation" band throughout. Level 10 uses **Thread Recall** instead
// of the default Sequence Recall, per level-blueprint.md §5.
//
// Bonus-level mechanic: randomly assigned — rolled for Map 4 as
// **Spatial Memory (Constellation Recall)**.

import type { Level } from '../types';
import { cardLevel, sequenceLevel, threadRecallKeyMemory, constellationBonus } from './helpers';

export const MAP4_LEVELS: Level[] = [
  cardLevel(
    4,
    1,
    [4, 4],
    8,
    0,
    'distinct',
    'map4-story.md opening',
    '"Bring it back," Wanax Melantheus said, of a golden axe older than his grandfather\'s claim to the hall. Aristandros said yes before anyone could talk him out of it.',
  ),
  cardLevel(
    4,
    2,
    [4, 4],
    8,
    0,
    'distinct',
    'map4-story.md',
    'Thyra had been a palace once — painted plaster still clinging to walls half-buried in grey ash the locals called, simply, the mountain\'s grief.',
  ),
  cardLevel(
    4,
    3,
    [4, 4],
    8,
    0,
    'similar',
    'map4-story.md',
    '"My ancestor gave the thread to a man who promised to come back for her and didn\'t," Thessaly said, coiling out a spool of her own.',
  ),
  cardLevel(
    4,
    4,
    [4, 4],
    8,
    0,
    'similar',
    'map4-story.md',
    'The labyrinth was built to teach, not to trap — a memory-path priests once walked blindfolded. Ash and years had erased half the guiding marks.',
  ),
  sequenceLevel(
    4,
    5,
    3,
    'map4-story.md, reading the ash',
    "I read the pattern the way ash had settled thicker on some walls than others — the same instinct that once told a boy which stars meant safe water.",
  ),
  cardLevel(
    4,
    6,
    [4, 4],
    8,
    0,
    'distinct',
    'map4-story.md',
    'Ash-stirred shapes in torchlight. A shoulder too broad, a breath too wrong, somewhere below us in the dark.',
  ),
  cardLevel(
    4,
    7,
    [4, 4],
    8,
    0,
    'distinct',
    'map4-story.md',
    'I led us not by the thread alone but by instinct — past the thing in the dark rather than through it.',
  ),
  cardLevel(
    4,
    8,
    [4, 4],
    8,
    0,
    'similar',
    'map4-story.md',
    'The center chamber. The golden axe, lying exactly where centuries of grief and neglect had left it, untouched.',
  ),
  cardLevel(
    4,
    9,
    [4, 4],
    8,
    0,
    'similar',
    'map4-story.md',
    'The floor shuddered as we left — not the bull, or not only the bull, but the mountain itself, remembering that it had once broken the sky.',
  ),
  threadRecallKeyMemory(
    4,
    9,
    'map4-story.md §"Key Memory — The Ash-Bull"',
    "Thessaly's thread, spent to almost nothing, and my own memory of the way in — the only two things standing between us and staying down there for good.",
  ),
  constellationBonus(
    4,
    [5, 5],
    4,
    2,
    2,
    'map4-side-story-1.md',
    '"That\'s what the mountain actually took," Thessaly said. "Not the buildings. The last woman who could\'ve taught the next one properly."',
  ),
];
