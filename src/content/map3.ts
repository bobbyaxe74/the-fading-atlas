// Map 3 — The Mountain Spine ("The Crossing") — a.i./plan/map3-story.md,
// a.i./plan/map3-side-story-1.md. Difficulty per level-blueprint.md §3's
// "Early core/Mid escalation" (L1-9) / "Mid/Late escalation" (L10) bands.
//
// Bonus-level mechanic: randomly assigned — rolled for Map 3 as
// **Code Recall (Drinking Cup Match)**.

import type { Level } from '../types';
import { cardLevel, sequenceLevel, codeRecallBonus } from './helpers';

export const MAP3_LEVELS: Level[] = [
  cardLevel(
    3,
    1,
    [4, 4],
    8,
    0,
    'distinct',
    'map3-story.md opening',
    "The Alkyone had survived worse water than this, Aristandros kept saying, like repeating it might make it retroactively true.",
  ),
  cardLevel(
    3,
    2,
    [4, 4],
    8,
    0,
    'distinct',
    'map3-story.md',
    '"Whatever you owe him, captain, this is a strange season to still be paying it off," Podarkes said, finally saying what everyone had been not-saying.',
  ),
  cardLevel(
    3,
    3,
    [4, 4],
    8,
    0,
    'similar',
    'map3-story.md',
    'We lost the Alkyone on rocks my own careful charts had never once shown this far north. We did not lose each other — not yet.',
  ),
  cardLevel(
    3,
    4,
    [4, 4],
    8,
    0,
    'similar',
    'map3-story.md',
    'Five of us on foot, climbing into a spine of grey mountains above a coastline with no ship left to return to.',
  ),
  sequenceLevel(
    3,
    5,
    3,
    'map3-story.md, the cyclops',
    'A vast, sad, half-blind shepherd gave us a path down the far side, and an unprompted warning about the centaurs holding the pass beyond it.',
  ),
  cardLevel(
    3,
    6,
    [4, 4],
    8,
    0,
    'distinct',
    'map3-story.md',
    '"We have nothing left to tribute," Nikandra said. "Then we go through," said Aristandros, and it went as badly as everyone but him expected.',
  ),
  cardLevel(
    3,
    7,
    [4, 4],
    8,
    0,
    'distinct',
    'map3-story.md',
    'The centaurs herded us off the low path and onto an exposed ridge just as the sky I\'d been watching all afternoon did what I knew it would.',
  ),
  cardLevel(
    3,
    8,
    [4, 4],
    8,
    0,
    'similar',
    'map3-story.md',
    'Wind and ice and a darkness so complete the only way we tracked each other was by voice, screamed hoarse across a gap that felt wider each time.',
  ),
  cardLevel(
    3,
    9,
    [4, 4],
    8,
    0,
    'similar',
    'map3-story.md, the spear in the dark',
    'A centaur\'s spear, aimed at my back in the black and the noise, that Podarkes saw and I didn\'t.',
  ),
  sequenceLevel(
    3,
    10,
    4,
    'map3-story.md §"Key Memory — The Storm on the Spine"',
    'He shoved me sideways hard enough to fall clear, and went over the ridge himself in the same motion, and made no sound on the way down that any of us could hear.',
    true,
  ),
  codeRecallBonus(
    3,
    4,
    7,
    'map3-side-story-1.md',
    '"The one you lost — the mountain didn\'t get to keep him. You three did," the old goatherd woman said. "That\'s worth carrying down, even without a body to burn."',
  ),
];
