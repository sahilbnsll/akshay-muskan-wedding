/**
 * An open palm, fingers up and thumb to the right. The painter of the two hands (scripts/make-hands.mjs) and the mehendi
 * that is drawn on them (mehndi.ts) both read these numbers, so every line lies where the finger is.
 * Units: a palm is about 0.6 wide. The picture shows x from -0.75 to 0.75 and y from -0.85 to 1.05.
 */
export type Finger = { x: number; y: number; /** Which way it leans, in degrees. */ lean: number; long: number; r: number };
export const FINGERS: Finger[] = [
  { x: -0.268, y: 0.2, lean: -11, long: 0.45, r: 0.07 }, { x: -0.098, y: 0.275, lean: -3.5, long: 0.6, r: 0.077 },
  { x: 0.077, y: 0.285, lean: 2.5, long: 0.655, r: 0.079 }, { x: 0.243, y: 0.23, lean: 9, long: 0.565, r: 0.077 },
];
export const THUMB = { base: [0.215, -0.2], knee: [0.43, 0.0], tip: [0.545, 0.215], r: [0.105, 0.09, 0.076] };
export const FRAME = { x: -0.75, y: 1.05, w: 1.5, h: 1.9, /** pixels to a unit */ k: 500 };
export const tipOf = (f: Finger): [number, number] => { const a = (f.lean * Math.PI) / 180; return [f.x + Math.sin(a) * f.long, f.y + Math.cos(a) * f.long]; };
