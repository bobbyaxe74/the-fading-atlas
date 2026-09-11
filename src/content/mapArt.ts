// Per-map illustrated art, rolled out map-by-map as Midjourney assets land
// (a.i./mid-journey/ → the Atlas Art Index prompt set). Every lookup here
// falls back to the original placeholder (emoji glyph / flat CSS) for a map
// whose art hasn't landed yet, so partial rollout never breaks rendering.

import type { MapNumber } from '../types';

import map1Anchor from '../assets/maps/map1/icons/anchor.jpg';
import map1Gull from '../assets/maps/map1/icons/gull.jpg';
import map1Net from '../assets/maps/map1/icons/net.jpg';
import map1Lighthouse from '../assets/maps/map1/icons/lighthouse.jpg';
import map1Shell from '../assets/maps/map1/icons/shell.jpg';
import map1Rope from '../assets/maps/map1/icons/rope.jpg';
import map1Boat from '../assets/maps/map1/icons/boat.jpg';
import map1Compass from '../assets/maps/map1/icons/compass.jpg';
import map1Atmosphere from '../assets/maps/map1/atmosphere.jpg';
import map1CoinFace from '../assets/maps/map1/coin-face.jpg';
import map1KnotLoopHitch from '../assets/maps/map1/knots/loop-hitch.jpg';
import map1KnotCleatWrap from '../assets/maps/map1/knots/cleat-wrap.jpg';
import map1KnotOverhand from '../assets/maps/map1/knots/overhand.jpg';
import map1KnotBowline from '../assets/maps/map1/knots/bowline.jpg';
import map1KnotCoil from '../assets/maps/map1/knots/coil.jpg';
import map1KnotFigureEight from '../assets/maps/map1/knots/figure-eight.jpg';

import map2WheatSheaf from '../assets/maps/map2/icons/wheat-sheaf.jpg';
import map2RiverReed from '../assets/maps/map2/icons/river-reed.jpg';
import map2OxYoke from '../assets/maps/map2/icons/ox-yoke.jpg';
import map2Amphora from '../assets/maps/map2/icons/amphora.jpg';
import map2WillowLeaf from '../assets/maps/map2/icons/willow-leaf.jpg';
import map2CartWheel from '../assets/maps/map2/icons/cart-wheel.jpg';
import map2BronzeIngot from '../assets/maps/map2/icons/bronze-ingot.jpg';
import map2WovenBasket from '../assets/maps/map2/icons/woven-basket.jpg';
import map2Atmosphere from '../assets/maps/map2/atmosphere.jpg';
import map2CoinFace from '../assets/maps/map2/coin-face.jpg';
import map2NightSky from '../assets/maps/map2/night-sky.jpg';

import map3Cairn from '../assets/maps/map3/icons/cairn.jpg';
import map3Goat from '../assets/maps/map3/icons/goat.jpg';
import map3IcePick from '../assets/maps/map3/icons/ice-pick.jpg';
import map3StormCloud from '../assets/maps/map3/icons/storm-cloud.jpg';
import map3WaymarkerStone from '../assets/maps/map3/icons/waymarker-stone.jpg';
import map3PineBough from '../assets/maps/map3/icons/pine-bough.jpg';
import map3RopeLadder from '../assets/maps/map3/icons/rope-ladder.jpg';
import map3WatchFire from '../assets/maps/map3/icons/watch-fire.jpg';
import map3Atmosphere from '../assets/maps/map3/atmosphere.jpg';
import map3CoinFace from '../assets/maps/map3/coin-face.jpg';
import map3CupGoldBanded from '../assets/maps/map3/cups/gold-banded.jpg';
import map3CupSlateMeander from '../assets/maps/map3/cups/slate-meander.jpg';
import map3CupWaveMoon from '../assets/maps/map3/cups/wave-moon.jpg';
import map3CupBullLion from '../assets/maps/map3/cups/bull-lion.jpg';
import map3CupSeaSerpent from '../assets/maps/map3/cups/sea-serpent.jpg';
import map3CupTridentOath from '../assets/maps/map3/cups/trident-oath.jpg';

import map4Labrys from '../assets/maps/map4/icons/labrys.jpg';
import map4AshCloud from '../assets/maps/map4/icons/ash-cloud.jpg';
import map4ThreadSpool from '../assets/maps/map4/icons/thread-spool.jpg';
import map4BullHorn from '../assets/maps/map4/icons/bull-horn.jpg';
import map4PlasterFragment from '../assets/maps/map4/icons/plaster-fragment.jpg';
import map4ObsidianShard from '../assets/maps/map4/icons/obsidian-shard.jpg';
import map4PalaceColumn from '../assets/maps/map4/icons/palace-column.jpg';
import map4VolcanicVent from '../assets/maps/map4/icons/volcanic-vent.jpg';
import map4Atmosphere from '../assets/maps/map4/atmosphere.jpg';
import map4CoinFace from '../assets/maps/map4/coin-face.jpg';
import map4AshSky from '../assets/maps/map4/ash-sky.jpg';
import map4ThreadMotif from '../assets/maps/map4/thread-motif.jpg';

import map5AmberOre from '../assets/maps/map5/icons/amber-ore.jpg';
import map5StormBolt from '../assets/maps/map5/icons/storm-bolt.jpg';
import map5Trident from '../assets/maps/map5/icons/trident.jpg';
import map5WaveCrest from '../assets/maps/map5/icons/wave-crest.jpg';
import map5OculusEye from '../assets/maps/map5/icons/oculus-eye.jpg';
import map5NorthernPelt from '../assets/maps/map5/icons/northern-pelt.jpg';
import map5WeddingTorque from '../assets/maps/map5/icons/wedding-torque.jpg';
import map5SeaStar from '../assets/maps/map5/icons/sea-star.jpg';
import map5Atmosphere from '../assets/maps/map5/atmosphere.jpg';
import map5CoinFace from '../assets/maps/map5/coin-face.jpg';
import map5KnotBraidedSplice from '../assets/maps/map5/knots/braided-splice.jpg';
import map5KnotThimbleHitch from '../assets/maps/map5/knots/thimble-hitch.jpg';
import map5KnotNetMend from '../assets/maps/map5/knots/net-mend.jpg';
import map5KnotFigureEight from '../assets/maps/map5/knots/figure-eight.jpg';
import map5KnotStormSplice from '../assets/maps/map5/knots/storm-splice.jpg';
import map5KnotDoubleSplice from '../assets/maps/map5/knots/double-splice.jpg';
import map5SplitTrackA from '../assets/maps/map5/split/track-a-route.jpg';
import map5SplitTrackB from '../assets/maps/map5/split/track-b-rhythm.jpg';

import map6WarTent from '../assets/maps/map6/icons/war-tent.jpg';
import map6ShipsProw from '../assets/maps/map6/icons/ships-prow.jpg';
import map6LaurelBranch from '../assets/maps/map6/icons/laurel-branch.jpg';
import map6OathKnot from '../assets/maps/map6/icons/oath-knot.jpg';
import map6WatchHorn from '../assets/maps/map6/icons/watch-horn.jpg';
import map6Oar from '../assets/maps/map6/icons/oar.jpg';
import map6ShieldBoss from '../assets/maps/map6/icons/shield-boss.jpg';
import map6SignalFire from '../assets/maps/map6/icons/signal-fire.jpg';
import map6Atmosphere from '../assets/maps/map6/atmosphere.jpg';
import map6CoinFace from '../assets/maps/map6/coin-face.jpg';
import map6SmokeSky from '../assets/maps/map6/smoke-sky.jpg';

export type CardIcon =
  | { kind: 'image'; src: string; label: string }
  | { kind: 'emoji'; glyph: string; label: string };

const EMOJI_CARD_ICONS: [string, string][] = [
  ['⚓', 'Anchor'],
  ['🕊️', 'Gull'],
  ['🕸️', 'Net'],
  ['🗼', 'Lighthouse'],
  ['🐚', 'Shell'],
  ['🌀', 'Rope'],
  ['⛵', 'Boat'],
  ['🧭', 'Compass'],
];

const EMOJI_KNOT_ICONS: [string, string][] = [
  ['🪢', 'Loop hitch'],
  ['🪝', 'Cleat wrap'],
  ['🧵', 'Overhand'],
  ['⚓', 'Bowline'],
  ['🔗', 'Coil'],
  ['🪮', 'Figure eight'],
];

const EMOJI_CUP_ICONS: [string, string][] = [
  ['🟢', 'Green cup'],
  ['⚪', 'White cup'],
  ['🟠', 'Orange cup'],
  ['🔵', 'Blue cup'],
  ['🟣', 'Purple cup'],
  ['🟡', 'Yellow cup'],
  ['🔴', 'Red cup'],
  ['🟤', 'Brown cup'],
  ['⚫', 'Black cup'],
  ['🟩', 'Green-tile cup'],
  ['🟦', 'Blue-tile cup'],
  ['🟨', 'Yellow-tile cup'],
];

function emojiIcons(pairs: [string, string][]): CardIcon[] {
  return pairs.map(([glyph, label]) => ({ kind: 'emoji', glyph, label }));
}

const MAP_CARD_ICONS: Partial<Record<MapNumber, CardIcon[]>> = {
  1: [
    { kind: 'image', src: map1Anchor, label: 'Anchor' },
    { kind: 'image', src: map1Gull, label: 'Gull' },
    { kind: 'image', src: map1Net, label: 'Net' },
    { kind: 'image', src: map1Lighthouse, label: 'Lighthouse' },
    { kind: 'image', src: map1Shell, label: 'Shell' },
    { kind: 'image', src: map1Rope, label: 'Rope' },
    { kind: 'image', src: map1Boat, label: 'Boat' },
    { kind: 'image', src: map1Compass, label: 'Compass' },
  ],
  2: [
    { kind: 'image', src: map2WheatSheaf, label: 'Wheat sheaf' },
    { kind: 'image', src: map2RiverReed, label: 'River reed' },
    { kind: 'image', src: map2OxYoke, label: 'Ox yoke' },
    { kind: 'image', src: map2Amphora, label: 'Amphora' },
    { kind: 'image', src: map2WillowLeaf, label: 'Willow leaf' },
    { kind: 'image', src: map2CartWheel, label: 'Cart wheel' },
    { kind: 'image', src: map2BronzeIngot, label: 'Bronze ingot' },
    { kind: 'image', src: map2WovenBasket, label: 'Woven basket' },
  ],
  3: [
    { kind: 'image', src: map3Cairn, label: 'Stone cairn' },
    { kind: 'image', src: map3Goat, label: 'Mountain goat' },
    { kind: 'image', src: map3IcePick, label: 'Ice pick' },
    { kind: 'image', src: map3StormCloud, label: 'Storm cloud' },
    { kind: 'image', src: map3WaymarkerStone, label: 'Ridge marker' },
    { kind: 'image', src: map3PineBough, label: 'Pine bough' },
    { kind: 'image', src: map3RopeLadder, label: 'Rope ladder' },
    { kind: 'image', src: map3WatchFire, label: 'Watch-fire' },
  ],
  4: [
    { kind: 'image', src: map4Labrys, label: 'Double axe' },
    { kind: 'image', src: map4AshCloud, label: 'Ash cloud' },
    { kind: 'image', src: map4ThreadSpool, label: 'Spool of thread' },
    { kind: 'image', src: map4BullHorn, label: 'Bull horn' },
    { kind: 'image', src: map4PlasterFragment, label: 'Painted plaster fragment' },
    { kind: 'image', src: map4ObsidianShard, label: 'Obsidian shard' },
    { kind: 'image', src: map4PalaceColumn, label: 'Palace column' },
    { kind: 'image', src: map4VolcanicVent, label: 'Volcanic vent' },
  ],
  5: [
    { kind: 'image', src: map5AmberOre, label: 'Amber ore' },
    { kind: 'image', src: map5StormBolt, label: 'Storm bolt' },
    { kind: 'image', src: map5Trident, label: 'Trident mark' },
    { kind: 'image', src: map5WaveCrest, label: 'Wave crest' },
    { kind: 'image', src: map5OculusEye, label: "Ship's eye" },
    { kind: 'image', src: map5NorthernPelt, label: 'Northern pelt' },
    { kind: 'image', src: map5WeddingTorque, label: 'Wedding torque' },
    { kind: 'image', src: map5SeaStar, label: 'Sea star' },
  ],
  6: [
    { kind: 'image', src: map6WarTent, label: 'War-camp tent' },
    { kind: 'image', src: map6ShipsProw, label: "Ship's prow" },
    { kind: 'image', src: map6LaurelBranch, label: 'Laurel branch' },
    { kind: 'image', src: map6OathKnot, label: 'Oath-knot' },
    { kind: 'image', src: map6WatchHorn, label: 'Watch-horn' },
    { kind: 'image', src: map6Oar, label: 'Oar' },
    { kind: 'image', src: map6ShieldBoss, label: 'Shield boss' },
    { kind: 'image', src: map6SignalFire, label: 'Signal fire' },
  ],
};

const MAP_KNOT_ICONS: Partial<Record<MapNumber, CardIcon[]>> = {
  1: [
    { kind: 'image', src: map1KnotLoopHitch, label: 'Loop hitch' },
    { kind: 'image', src: map1KnotCleatWrap, label: 'Cleat wrap' },
    { kind: 'image', src: map1KnotOverhand, label: 'Overhand' },
    { kind: 'image', src: map1KnotBowline, label: 'Bowline' },
    { kind: 'image', src: map1KnotCoil, label: 'Coil' },
    { kind: 'image', src: map1KnotFigureEight, label: 'Figure eight' },
  ],
  5: [
    { kind: 'image', src: map5KnotBraidedSplice, label: 'Braided splice' },
    { kind: 'image', src: map5KnotThimbleHitch, label: 'Thimble hitch' },
    { kind: 'image', src: map5KnotNetMend, label: 'Net mend' },
    { kind: 'image', src: map5KnotFigureEight, label: 'Figure eight' },
    { kind: 'image', src: map5KnotStormSplice, label: 'Storm splice' },
    { kind: 'image', src: map5KnotDoubleSplice, label: 'Double splice' },
  ],
};

const MAP_CUP_ICONS: Partial<Record<MapNumber, CardIcon[]>> = {
  3: [
    { kind: 'image', src: map3CupGoldBanded, label: 'Gold-banded horn' },
    { kind: 'image', src: map3CupSlateMeander, label: 'Slate meander horn' },
    { kind: 'image', src: map3CupWaveMoon, label: 'Wave and moon horn' },
    { kind: 'image', src: map3CupBullLion, label: 'Bull and lion horn' },
    { kind: 'image', src: map3CupSeaSerpent, label: 'Sea-serpent horn' },
    { kind: 'image', src: map3CupTridentOath, label: 'Trident oath horn' },
  ],
};

const MAP_ATMOSPHERE: Partial<Record<MapNumber, string>> = {
  1: map1Atmosphere,
  2: map2Atmosphere,
  3: map3Atmosphere,
  4: map4Atmosphere,
  5: map5Atmosphere,
  6: map6Atmosphere,
};

const MAP_COIN_FACE: Partial<Record<MapNumber, string>> = {
  1: map1CoinFace,
  2: map2CoinFace,
  3: map3CoinFace,
  4: map4CoinFace,
  5: map5CoinFace,
  6: map6CoinFace,
};

const MAP_CONSTELLATION_SKY: Partial<Record<MapNumber, string>> = {
  2: map2NightSky,
  4: map4AshSky,
  6: map6SmokeSky,
};

const MAP_THREAD_MOTIF: Partial<Record<MapNumber, string>> = {
  4: map4ThreadMotif,
};

const MAP_SPLIT_TRACKS: Partial<Record<MapNumber, { trackA: string; trackB: string }>> = {
  5: { trackA: map5SplitTrackA, trackB: map5SplitTrackB },
};

export function getCardIcons(map: MapNumber): CardIcon[] {
  return MAP_CARD_ICONS[map] ?? emojiIcons(EMOJI_CARD_ICONS);
}

export function getKnotIcons(map: MapNumber): CardIcon[] {
  return MAP_KNOT_ICONS[map] ?? emojiIcons(EMOJI_KNOT_ICONS);
}

export function getCupIcons(map: MapNumber): CardIcon[] {
  return MAP_CUP_ICONS[map] ?? emojiIcons(EMOJI_CUP_ICONS);
}

export function getMapAtmosphere(map: MapNumber): string | null {
  return MAP_ATMOSPHERE[map] ?? null;
}

export function getMapCoinFace(map: MapNumber): string | null {
  return MAP_COIN_FACE[map] ?? null;
}

export function getConstellationSky(map: MapNumber): string | null {
  return MAP_CONSTELLATION_SKY[map] ?? null;
}

export function getThreadMotif(map: MapNumber): string | null {
  return MAP_THREAD_MOTIF[map] ?? null;
}

export function getSplitTracks(map: MapNumber): { trackA: string; trackB: string } | null {
  return MAP_SPLIT_TRACKS[map] ?? null;
}
