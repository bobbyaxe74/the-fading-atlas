// Hub display metadata — a.i./plan/hub-and-map-select-ui.md §3.3,
// a.i./plan/proposal.md §4 (per-map "Voyage hook" one-liners).

import type { MapNumber } from '../types';

export type MapInfo = {
  number: MapNumber;
  name: string;
  voyageTitle: string;
  hook: string;
};

export const MAPS: MapInfo[] = [
  {
    number: 1,
    name: 'Coastal Fringe',
    voyageTitle: 'Where It Started',
    hook: 'His first real posting as a young hand, leaving home for the first time.',
  },
  {
    number: 2,
    name: 'Verdant Lowlands',
    voyageTitle: 'The Trade Run',
    hook: 'Years later, running trade routes upriver — friendship, betrayal, and a first real loss.',
  },
  {
    number: 3,
    name: 'Mountain Spine',
    voyageTitle: 'The Crossing',
    hook: 'His most dangerous expedition, forced overland after a wrecked ship.',
  },
  {
    number: 4,
    name: 'Ashfallen Isles',
    voyageTitle: 'The Drowned Labyrinth',
    hook: 'Shipless and grieving, retrieving a relic from a buried island civilization.',
  },
  {
    number: 5,
    name: 'Amber Coast',
    voyageTitle: 'The Old Debt',
    hook: "A debt the captain has owed the sea for twenty years finally comes due.",
  },
  {
    number: 6,
    name: 'Aulis',
    voyageTitle: 'The Gathering Storm',
    hook: 'The historic mustering of a fleet bound for war, and the choice to walk away from it.',
  },
];
