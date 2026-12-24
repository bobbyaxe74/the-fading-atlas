export type Weather = 'mist' | 'pollen' | 'snow' | 'ash' | 'rain' | 'ember';
export type Vessel = 'ship' | 'party';
export type HazardLook = 'rock' | 'crevasse' | 'pit' | 'camp' | 'flame';

export type Theme = {
  scene: string;
  vessel: Vessel;
  hazard: HazardLook;
  weather: Weather;
  /** Watercolour washes on the chart. */
  wash: string; washDeep: string; land: string;
  fog: string; sky: string; sun: string; sunPower: number;
  accent: string;
  /** What the hidden-hazard count is called here. */
  sense: string; hazardName: string;
};

export const THEMES: Theme[] = [
  { scene: 'map1', vessel: 'ship', hazard: 'rock', weather: 'mist', wash: '#4f9aa0', washDeep: '#2a6a78', land: '#b9a468', fog: '#d9dcd2', sky: '#dfe9ea', sun: '#ffe2b8', sunPower: 2.5, accent: '#2f7a80', sense: 'White water', hazardName: 'reef' },
  { scene: 'map2', vessel: 'ship', hazard: 'rock', weather: 'pollen', wash: '#6d9a78', washDeep: '#3f7263', land: '#93a550', fog: '#dfe0c4', sky: '#eef0d8', sun: '#ffe0a0', sunPower: 2.7, accent: '#5c7d34', sense: 'White water', hazardName: 'snag' },
  { scene: 'map3', vessel: 'party', hazard: 'crevasse', weather: 'snow', wash: '#a9b8c6', washDeep: '#7488a0', land: '#6f7d78', fog: '#cdd6e0', sky: '#c4d2e4', sun: '#dfe8ff', sunPower: 2.1, accent: '#4b6485', sense: 'Hollow snow', hazardName: 'crevasse' },
  { scene: 'map4', vessel: 'party', hazard: 'pit', weather: 'ash', wash: '#a08a76', washDeep: '#6f5c50', land: '#8d8378', fog: '#a9a5a2', sky: '#b9b4b0', sun: '#ffd0a0', sunPower: 1.8, accent: '#a04a30', sense: 'Cold draught', hazardName: 'pit' },
  { scene: 'map5', vessel: 'ship', hazard: 'rock', weather: 'rain', wash: '#3d6684', washDeep: '#1f3f5c', land: '#8a8458', fog: '#8fa0b0', sky: '#9fb4cc', sun: '#cfdcff', sunPower: 1.7, accent: '#c98a1e', sense: 'White water', hazardName: 'reef' },
  { scene: 'map6', vessel: 'party', hazard: 'camp', weather: 'ember', wash: '#a99a78', washDeep: '#6f6a5c', land: '#8a7a58', fog: '#9a8f88', sky: '#c8bcc4', sun: '#ffc890', sunPower: 2.2, accent: '#b0502a', sense: 'Sleepers near', hazardName: 'sleeping men' },
  { scene: 'title', vessel: 'party', hazard: 'flame', weather: 'ember', wash: '#8d6a50', washDeep: '#523a30', land: '#5a4a40', fog: '#6e5f58', sky: '#a88c78', sun: '#ffa060', sunPower: 1.6, accent: '#b0502a', sense: 'Heat', hazardName: 'fallen beams' },
];

/** The last sea: no chapter's colours, only dusk. */
export const HOME_THEME: Theme = { ...THEMES[0], scene: 'map1', weather: 'mist', wash: '#5a6f9a', washDeep: '#2f3d66', land: '#7a8a5a', fog: '#b8b4c8', sky: '#c8c4e0', sun: '#ffc8a0', sunPower: 1.9, accent: '#4a5a90' };
