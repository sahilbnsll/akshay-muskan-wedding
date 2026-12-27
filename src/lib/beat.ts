/** Everything that dances shares one beat: the drum, their feet and their hands. */
export const BEAT = 0.54; // seconds in a beat of the dhol
let from = 0;
/** The drum starts now: from here on beats are counted from its first stroke. */
export const startBeat = (ms: number) => { from = ms; };
/** How many beats have gone by at a moment on the page's own clock. */
export const beats = (ms: number) => (ms - from) / 1000 / BEAT;
