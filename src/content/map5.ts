// Map 5 — The Amber Coast ("The Old Debt") — a.i./plan/map5-story.md,
// a.i./plan/map5-side-story-1.md. Difficulty per level-blueprint.md §3's
// "Mid/Late escalation" (L1-4) / "Late escalation" (L5-10) bands. Level 10
// uses **Split Attention** instead of the default Sequence Recall, per
// level-blueprint.md §5.
//
// Bonus-level mechanic: randomly assigned — rolled for Map 5 as
// **Pattern Memory (Knot Pattern)**.

import type { Level } from '../types';
import { cardLevel, sequenceLevel, splitAttentionKeyMemory, knotPatternBonus } from './helpers';

export const MAP5_LEVELS: Level[] = [
  cardLevel(
    5,
    1,
    [4, 4],
    8,
    0,
    'distinct',
    'map5-story.md opening',
    "The new ship didn't have a name yet when we sailed her north. Sailing an unnamed hull felt like grieving something I hadn't finished grieving.",
  ),
  cardLevel(
    5,
    2,
    [4, 4],
    8,
    0,
    'distinct',
    'map5-story.md',
    'Amber for a royal wedding gift, fair coin, fair weather — nothing that should have required Nikandra to make an offering at every headland we passed.',
  ),
  cardLevel(
    5,
    3,
    [4, 4],
    8,
    0,
    'similar',
    'map5-story.md',
    '"I\'m north of anywhere I\'ve made offerings before, on a ship with no name," Nikandra said. "Call it worry. Call it arithmetic."',
  ),
  cardLevel(
    5,
    4,
    [4, 4],
    8,
    0,
    'similar',
    'map5-story.md',
    'It was collected on the ninth night, in a storm that came up too fast, too focused — weather with an opinion rather than a cause.',
  ),
  sequenceLevel(
    5,
    5,
    4,
    'map5-story.md, the captain\'s confession',
    '"I know what I owe you! I have known for twenty years!" Aristandros shouted, to the sea rather than to his crew, though both were listening.',
  ),
  cardLevel(
    5,
    6,
    [4, 4],
    8,
    0,
    'distinct',
    'map5-story.md',
    'A young captain, wrecked once, bargained his eye for his life — and promised to give up the sea within ten years. Ten had become twenty.',
  ),
  cardLevel(
    5,
    7,
    [4, 4],
    8,
    0,
    'distinct',
    'map5-story.md',
    '"I can\'t give her up," he said, and I understood he no longer meant the ship, but the sea itself, the whole shape of the life he\'d built.',
  ),
  cardLevel(
    5,
    8,
    [4, 4],
    8,
    0,
    'similar',
    'map5-story.md',
    'The storm did not drown him. It also did not forgive him — the sea simply let us live, the way it had once before, without settling anything.',
  ),
  cardLevel(
    5,
    9,
    [4, 4],
    8,
    0,
    'similar',
    'map5-story.md, the amber markets',
    '"Not because I\'ve paid what I owe," he said, turning the amber over in his hand. "Because I\'ve finally stopped pretending I ever intended to."',
  ),
  splitAttentionKeyMemory(
    5,
    5,
    4,
    'map5-story.md §"Key Memory — The Debt Collected"',
    'The last storm he ever blamed on an unpaid debt. Whatever came after, he faced as a man rather than a debtor.',
  ),
  knotPatternBonus(
    5,
    4,
    9,
    'brisk',
    'map5-side-story-1.md',
    '"An owl doesn\'t need a temple\'s permission to see clearly in the dark," Melia told her, the day she left the shrine for good. Nikandra has tried to be worth that gift ever since.',
  ),
];
