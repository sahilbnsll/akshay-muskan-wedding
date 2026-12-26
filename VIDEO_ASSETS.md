# Video clips for the character scenes

**No videos have been generated.** No video generation tool was available while this site was built.
Every scene currently runs on your original artwork, animated live in the browser. When you have real
clips, drop them in and the site uses them automatically.

## Adding a clip

1. Save the file in `public/assets/videos/`.
2. In `src/config/wedding.ts`, set its line under `videos`, for example `entrance: "/assets/videos/entrance.webm"`.
3. If a clip fails to load, or a guest has reduced motion turned on, the built-in scene is shown.

| Config key | Where it appears | Length |
| --- | --- | --- |
| `reveal` | Behind the envelope on the opening screen | 5 s loop |
| `entrance` | Under the arch in the hero | 6 s loop |
| `celebration` | "Come, let the flowers fall" | 6 s loop |
| `farewell` | Final scene | 6 s loop |

`glance` is a spare slot. To use it, wrap a couple in `<SceneVideo clip="glance">` (see `src/components/Hero.tsx`).

## Format

- Portrait or square, 1080 px tall, 24 or 30 fps, no sound, under about 3 MB each.
- Transparent background: **WebM (VP9 with alpha)**. Safari on iPhone does not show alpha in VP9, so for iPhones use an HEVC-with-alpha `.mov`, or render on the solid scene colour below and use a normal MP4.
- Characters stand on the bottom edge of the frame: groom on the viewer's left, bride on the right.
- End on the same pose as the start so that it loops.
- Most tools cannot output transparency. Generate on flat green `#00B140`, then key it out in an editor. The bouquet has sage-green leaves, so check that they survive the key, or use flat blue `#0047BB`.

## Reference images

Upload `public/assets/bride-chibi.png`, `public/assets/groom-chibi.png` and `public/assets/couple/chibi-couple-original.webp`.

**Paste at the start of every prompt:**

> Use the two reference characters exactly as they are. Stylised 3D chibi figures with large heads and a soft clay-like finish. Bride: long straight black hair, coral flower clip on the side of her hair, pearl necklace, strapless terracotta lace tea-length dress with gold embroidery (change this if you switch her dress), bouquet of coral and blush roses with eucalyptus, white heels. Groom: curly black hair, short beard and moustache, charcoal three-piece suit, dusty-rose tie and pocket square, coral rose boutonniere, silver watch, black shoes. Keep faces, hair, outfits, colours and proportions identical in every frame. Soft warm studio light from the upper left. Locked camera, full bodies in frame, feet on the bottom edge. Natural, restrained movement.

**Negative prompt:**

> change of outfit, change of face, realistic skin, extra fingers, extra limbs, morphing, flicker, text, watermark, logo, camera shake, zoom, exaggerated cartoon motion, lip sync, other people

### 1. `entrance`: walking in together
> The groom walks in from the left and the bride from the right with small, relaxed steps. They meet in the centre, stop side by side and turn gently to face the viewer. Her dress and hair settle a moment after she stops. Both smile. Flat solid background.

Scene colour for a non-transparent version: `#A33A33`

### 2. `glance`: a romantic look
> The couple stand side by side. He turns his head slowly towards her. A beat later she looks up at him, smiles shyly and lowers her eyes to her bouquet. He smiles. They return to facing the viewer. Slow blinks, gentle breathing. Flat solid background.

### 3. `reveal`: presenting the invitation
> The couple stand close together, visible from the waist up. They look down together at something in front of them, look at each other with a spark of excitement, then look up at the viewer. She gives her bouquet a tiny lift. Flat solid background.

Scene colour: `#6E1D2A`

### 4. `celebration`: under the petals
> The couple sway softly from side to side in time with each other while marigold and rose petals drift down. She tilts her head back and laughs quietly. He raises his free hand, palm up, and catches a petal. A few tiny gold sparkles. Flat solid background.

Scene colour: `#7A1F2B`

### 5. `farewell`: the final greeting
> The couple turn from each other to the viewer, bring their palms together at chest height in a warm namaste, bow their heads slightly, then lower their hands and lean gently together, smiling. Slow, graceful timing. Flat solid background.

Scene colour: `#E39A48`

If a tool loses the likeness, shorten the clip to 3 or 4 seconds, animate one character at a time, or give it the same image as the first and last frame.
