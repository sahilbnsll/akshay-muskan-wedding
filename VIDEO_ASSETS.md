# Video clips for the character scenes

**No videos have been generated.** No video generation tool was available while this site was built.
Every scene runs on two living 3D figures, animated in the browser. When you have real
clips, drop them in and the site uses them automatically.

## Adding a clip

1. Save the file in `public/assets/videos/`.
2. In `src/config/wedding.ts`, set its line under `videos`, for example `entrance: "/assets/videos/entrance.webm"`.
3. If a clip fails to load, or a guest has reduced motion turned on, the built-in scene is shown.

| Config key | Where it appears | Length |
| --- | --- | --- |
| `entrance` | The hall, right after the palace gate | 6 s loop |
| `glance` | Beginning of Our Story | 6 s loop |
| `lagan` `bhaat` `haldi` `mehendi` `phera` `baraat` `reception` | That ceremony's room | 6 s loop |
| `farewell` | The farewell at the very end | 6 s loop |

A clip replaces the characters only. The palace behind them stays.

## Format

- Portrait or square, 1080 px tall, 24 or 30 fps, no sound, under about 3 MB each.
- Transparent background: **WebM (VP9 with alpha)**. Safari on iPhone does not show alpha in VP9, so for iPhones use an HEVC-with-alpha `.mov`, or render on a plain colour close to the scene and use a normal MP4.
- Characters stand on the bottom edge of the frame: groom on the viewer's left, bride on the right.
- End on the same pose as the start so that it loops.
- Most tools cannot output transparency. Generate on flat green `#00B140`, then key it out in an editor. The bouquet has sage-green leaves, so check that they survive the key, or use flat blue `#0047BB`.

## Reference images

For `entrance` and `glance` upload `public/assets/characters/couture/couple.webp`.
For everything else upload the pair from that ceremony's folder, for example `public/assets/characters/haldi/couple.webp`. For `farewell` use `phera/couple.webp`.

**Paste at the start of every prompt:**

> Use the reference characters exactly as they are. Stylised 3D chibi figures with large heads and a soft clay-like finish. Keep faces, hair, outfits, jewellery, colours and proportions identical in every frame. Soft warm light from the upper left. Locked camera, full bodies in frame, feet on the bottom edge. Natural, restrained movement. Flat solid background.

**Negative prompt:**

> turban, veil, maang tikka, dupatta on the head, change of outfit, change of face, realistic skin, extra fingers, extra limbs, morphing, flicker, text, watermark, logo, camera shake, zoom, exaggerated cartoon motion, lip sync, other people

| Clip | Prompt |
| --- | --- |
| `entrance` | He walks in from the left and she from the right with small, relaxed steps. They meet in the centre, stop side by side and turn gently to face the viewer. Her dress and hair settle a moment after she stops. Both smile. |
| `glance` | They stand side by side. He turns his head slowly towards her. A beat later she looks up at him, smiles shyly and lowers her eyes to her bouquet. They return to facing the viewer. Slow blinks. |
| `lagan` | He raises one hand in welcome. She lifts the thali a little and its flame flickers. They share a small smile. |
| `bhaat` | He waves to arriving family with an easy laugh. She brings her palms together in welcome and bows her head slightly. |
| `haldi` | Sitting side by side, he dabs a little haldi on her cheek. She gasps, laughs, and dabs some back. Marigold petals drift down. |
| `mehendi` | She turns her palms slowly to show the mehendi. He leans in to look for his name, finds it, and grins. |
| `phera` | They walk one slow circle around a small sacred fire, he a step ahead, her dupatta trailing, and come back to face the viewer. Warm firelight moves on their clothes. |
| `baraat` | A night street of lanterns. He does the nagin dance, she snaps her fingers beside him, then both dance to the dhol while fireworks open behind them. |
| `reception` | They sway gently in time with each other while gold confetti falls. He offers his hand, she takes it and turns once. |
| `farewell` | They turn from each other to the viewer, bring their palms together in a warm namaste, bow their heads slightly, then lean gently together, smiling. |

If a tool loses the likeness, shorten the clip to 3 or 4 seconds, animate one character at a time, or give it the same image as the first and last frame.
