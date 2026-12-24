const scenes = import.meta.glob<string>('../art/scenes/*.webp', { eager: true, import: 'default', query: '?url' });
const icons = import.meta.glob<string>('../art/icons/*.webp', { eager: true, import: 'default', query: '?url' });
const coins = import.meta.glob<string>('../art/coins/*.webp', { eager: true, import: 'default', query: '?url' });
const faces = import.meta.glob<string>('../art/faces/*.webp', { eager: true, import: 'default', query: '?url' });

export const sceneArt = (name: string) => scenes[`../art/scenes/${name}.webp`];
export const iconArt = (name: string) => icons[`../art/icons/${name}.webp`];
export const coinArt = (chapter: number) => coins[`../art/coins/${chapter}.webp`];
export const faceArt = (name: string): string | undefined => faces[`../art/faces/${name}.webp`];
