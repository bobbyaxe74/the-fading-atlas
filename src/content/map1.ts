// Map 1 — The Coastal Fringe — a.i./plan/level-blueprint.md §6 (worked
// example) and a.i./plan/game-type-card-flip-and-match.md §3/§7. Story
// fragments are one-line beats distilled from map1-story.md /
// map1-side-story-1.md, per proposal.md §3's "short line of narration"
// delivery and level-blueprint.md §6's story-beat column.
//
// Bonus-level mechanic: randomly assigned once at content-authoring time per
// level-blueprint.md §4 — rolled for Map 1 as **Pattern Memory (Knot Pattern)**.

import type { Level } from '../types';
import { cardLevel, sequenceLevel, knotPatternBonus } from './helpers';

export const MAP1_LEVELS: Level[] = [
  cardLevel(
    1,
    1,
    [2, 2],
    2,
    2,
    'distinct',
    'map1-story.md opening',
    'The Fringe looked different from a moving deck than it ever had from the cliffs above Korakos — less a coastline, more a mouth.',
  ),
  cardLevel(
    1,
    2,
    [2, 3],
    3,
    2,
    'distinct',
    'map1-story.md',
    "Two days in, and the coast I'd half-known from sand-drawn charts was becoming real beneath the keel.",
  ),
  cardLevel(
    1,
    3,
    [2, 4],
    4,
    1,
    'distinct',
    'map1-story.md',
    "Aristandros gave me a grudging nod when the first prediction held true. Sailors don't say much. You know you've earned it when they stop checking your work behind your back.",
  ),
  cardLevel(
    1,
    4,
    [3, 4],
    6,
    1,
    'distinct',
    'map1-story.md',
    'Podarkes laughed — an actual laugh — when a swell broke exactly where I said it would. Something almost like trust, though nobody called it that out loud.',
  ),
  sequenceLevel(
    1,
    5,
    1,
    'map1-story.md, first night watch',
    "Anchored in the lee of a headland I didn't have a name for. Quiet water, thickening fog. I didn't know yet what the third night would bring.",
  ),
  cardLevel(
    1,
    6,
    [3, 4],
    6,
    0,
    'distinct',
    'map1-story.md',
    'The singing came off the water the way fog does — from everywhere and nowhere at once, growing without seeming to get louder.',
  ),
  cardLevel(
    1,
    7,
    [4, 4],
    8,
    0,
    'distinct',
    'map1-story.md, the singing begins',
    'Three men went to the rail before Aristandros barked them back. I felt the pull too, like a hand at the back of my ribs.',
  ),
  cardLevel(
    1,
    8,
    [4, 4],
    8,
    0,
    'similar',
    'map1-story.md',
    "Wax in the ears did nothing. It was Nikandra's owl feather, and my grandmother's tide-song, that gave the crew something true to hold onto instead.",
  ),
  cardLevel(
    1,
    9,
    [4, 4],
    8,
    0,
    'similar',
    'map1-story.md, approaching the cove',
    "Three nights on, we found a hidden cove my charts hadn't accounted for — the place where the singing, and the search, would finally end.",
  ),
  sequenceLevel(
    1,
    10,
    2,
    'map1-story.md §"Key Memory — The Hidden Cove"',
    'I stood alone at the bow and sang my grandmother\'s tide-song into the fog, my voice cracking, until the Nereid\'s grief let go of that stretch of coast for good.',
    true,
  ),
  knotPatternBonus(
    1,
    4,
    6,
    'slow',
    'map1-side-story-1.md',
    '"A man who can always find his way home is never really lost, no matter how far he sails." My grandmother\'s line, the one she told me to keep above all the rest.',
  ),
];
