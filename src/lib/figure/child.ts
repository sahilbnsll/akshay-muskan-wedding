import type { Seen } from "./actor";
import { calmFace, drawHead, type Face, type Head } from "./head";
import { move, spinX, spinY, spinZ, times, type M34 } from "./rig";
import type { Studio } from "./body";
/**
 * The little one in her arms. He goes wherever she rocks him, but he is his own person: looks about, up at his mother, at the
 * guest, blinks when he likes and wriggles a bit when everybody laughs.
 */
const { sin, max, min, exp } = Math, SIZE = 0.41, ARM = { x: -0.06, y: 4.6, z: 0.8 };
const scale = (k: number): M34 => Float64Array.of(k, 0, 0, 0, 0, k, 0, 0, 0, 0, k, 0);
/** Slow and never quite the same: three waves that do not fit together. */
const drift = (t: number, s: number) => 0.5 * sin(t * 0.41 + s) + 0.3 * sin(t * 0.73 + s * 2.3) + 0.2 * sin(t * 1.27 + s * 4.1);
const pulse = (t: number, every: number, at: number, w: number) => { const u = ((t + at) % every) - every / 2; return exp(-((u / w) ** 2)); };
export function drawChild(st: Studio, h: Head, pass: "shadow" | "colour", VP: Float32Array, SM: Float32Array, v: Seen, t: number) {
  const joy = min(1, max(0, v.face.smile - 0.55) * 2.4), look = drift(t, 1.3), up = pulse(t, 13.7, 4, 1.5), kick = joy * sin(t * 9) * 0.03, breath = 0.008 * sin(t * 2.6);
  const lap = times(v.built.bones[2], times(move(ARM.x, ARM.y + breath + Math.abs(kick) * 0.6, ARM.z), times(spinY(0.05 + 0.05 * look), times(spinX(-0.06), times(spinZ(0.05 + 0.035 * drift(t, 5) + kick), scale(SIZE))))));
  const head = times(lap, times(spinY(0.3 * look * (1 - up) - 0.12 * up), times(spinX(0.04 + 0.07 * drift(t, 3) - 0.24 * up), spinZ(0.09 * drift(t, 2) + 0.08 * up))));
  const shut = max(pulse(t, 4.3, 0, 0.075), pulse(t, 11.9, 2.2, 0.08)), f: Face = { ...calmFace(), blinkL: shut, blinkR: shut, smile: 0.25 + 0.75 * joy, brow: 3 * up + 2 * joy, gaze: 3.2 * drift(t * 1.6, 7), look: -2.2 * up, blush: 0.15 };
  drawHead(st, h, pass, VP, SM, head, lap, [0, 0, 0], f);
}
