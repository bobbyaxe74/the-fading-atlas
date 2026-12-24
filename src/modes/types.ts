/** `onDone` takes a star mask (bits 1, 2, 4), or 0 for a failed attempt. */
export type ModeProps<L> = { level: L; onDone: (mask: number) => void };
