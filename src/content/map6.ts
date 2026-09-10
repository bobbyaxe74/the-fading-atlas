// Map 6 — The Gathering Storm ("Aulis") — a.i./plan/map6-story.md,
// a.i./plan/map6-side-story-1.md. Difficulty per level-blueprint.md §3's
// "Late escalation" band throughout — the capstone map. Level 10 stays
// standard Sequence Recall (the hardest instance in the game, no mechanic
// swap), per level-blueprint.md §3.
//
// Bonus-level mechanic: randomly assigned — rolled for Map 6 as
// **Spatial Memory (Constellation Recall)**.

import type { Level } from '../types';
import { cardLevel, sequenceLevel, constellationBonus } from './helpers';

export const MAP6_LEVELS: Level[] = [
  cardLevel(
    6,
    1,
    [4, 4],
    8,
    0,
    'distinct',
    'map6-story.md opening',
    'We smelled the fleet before we saw it — pitch and woodsmoke thick enough to sit on the wind. More ships than I had known existed.',
  ),
  cardLevel(
    6,
    2,
    [4, 4],
    8,
    0,
    'distinct',
    'map6-story.md',
    '"Every king who owed an oath, every captain who wanted a share of what\'s coming after," the quartermaster said. "See old Nestor, if you\'re wanting counsel instead of orders."',
  ),
  cardLevel(
    6,
    3,
    [4, 4],
    8,
    0,
    'similar',
    'map6-story.md',
    'We listened to what the camp was actually saying under the recruiting-songs: the wind had held foul so long the priests had finally named a price for it.',
  ),
  cardLevel(
    6,
    4,
    [4, 4],
    8,
    0,
    'similar',
    'map6-story.md',
    "The wind turned fair the very hour the girl stopped breathing. Men queued for glory with that wind at their backs.",
  ),
  sequenceLevel(
    6,
    5,
    4,
    'map6-story.md, Artemis\'s price',
    '"They\'re calling it Artemis\'s price," Nikandra said. "As if the goddess demanded it, rather than a camp full of frightened men."',
  ),
  cardLevel(
    6,
    6,
    [4, 4],
    8,
    0,
    'distinct',
    'map6-story.md',
    '"I am not sailing a ship full of men to help finish a war that started with exactly this kind of arithmetic," she said. She was done being careful.',
  ),
  cardLevel(
    6,
    7,
    [4, 4],
    8,
    0,
    'distinct',
    'map6-story.md',
    'Aristandros didn\'t argue with her. I watched him make, visibly, the choice he\'d told us at the amber markets he intended to make eventually.',
  ),
  cardLevel(
    6,
    8,
    [4, 4],
    8,
    0,
    'similar',
    'map6-story.md',
    'We sought Nestor\'s tent, more out of respect for a name every sailor spoke carefully than any real hope of counsel.',
  ),
  cardLevel(
    6,
    9,
    [4, 4],
    8,
    0,
    'similar',
    'map6-story.md',
    '"Go home," Nestor told us. "This fight will still be being talked about long after everyone shouting about glory on that beach is bones. It won\'t miss three more."',
  ),
  sequenceLevel(
    6,
    10,
    4,
    'map6-story.md §"Key Memory — What the Wind Cost"',
    'We left the ship with a captain who wanted it, and split what little remained three ways, evenly — the way a family divides what\'s left, not the way strangers divide a wage.',
    true,
  ),
  constellationBonus(
    6,
    [5, 5],
    5,
    2,
    1.5,
    'map6-side-story-1.md',
    '"Put a bird on it somewhere," she said. "Small. So that if I ever see one of your charts again, I\'ll know it\'s yours before I even find your name on it."',
  ),
];
