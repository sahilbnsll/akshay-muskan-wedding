# Every picture, model and sound, and where it comes from

Nothing on this site was bought, copied from another site or taken from a stock library. The two Instagram films and the sites in [design-research.md](design-research.md) were looked at for ideas only.

| What | Files | Made by | Rights |
| --- | --- | --- | --- |
| The seven ceremony rooms, hall, courtyard, lake | `backgrounds/palace` | Modelled for this site in Blender, `scripts/blender/kit.py` and `rooms.py` | The couple's |
| Palace front, doors, passage arch | `backgrounds/palace/gate-*`, `palace/door.webp`, `palace/portal.webp` | `scripts/blender/gate.py` | The couple's |
| Walk into the courtyard | `films/arrival` | `scripts/blender/walk.py`, earlier version `scripts/palace` | The couple's |
| Flight to Krishna Resort | `films/resort` | The site's own painter, `scripts/palace/resort.glsl`, after the real building | The couple's. The building belongs to its owner |
| Flowers, garlands, petals | `decor/flowers.webp`, `decor/marigold-turn.webp`, `ui/garland.webp` | Modelled petal by petal, `scripts/blender/flowers.py` | The couple's |
| Things in the rooms, frames, lantern, chandelier | `decor/props.webp`, `palace/` | `scripts/palace` | The couple's |
| Bodies, clothes, jewellery | `characters/figure/*.bin` | `scripts/characters/studio`, `scripts/characters/figure` | The couple's |
| Faces of Akshay and Muskan | `characters/figure`, `couple/` | From the artwork the couple sent | The couple's |
| Faces of the relatives | `characters/family`, `characters/figure` | From the pictures the family sent. Sahil's portrait was brightened (`family/grade.mjs`) at his wish; the original is in `family/pristine` | The family's. They are public with this repo and the site |
| Henna cone | drawn in code, `characters/Character.tsx`; the pattern on the hands is part of the outfits | Drawn for this site | The couple's |
| Ornaments, borders, icons for the ceremonies | `ui/`, `rooms/`, `opening/`, code | Drawn for this site | The couple's |
| Music | `audio/placeholder-music.wav` | Composed for this site as a placeholder | The couple's. Replace it only with music you may use |
| Small icons | npm `lucide-react` | Lucide | ISC licence |
| Letters | Anek Latin, Anek Devanagari, Kalnia, Pinyon Script, Tiro Devanagari Hindi | Google Fonts, served from the site itself | SIL Open Font License |
| Map | shown inside the page | Google Maps | Google's terms |

## Software that ships with the page

Next.js, React and Lenis are under the MIT licence. GSAP is under its own free standard licence, which allows this use. `sharp` (Apache 2.0) prepares pictures on the server and never reaches a guest's phone.

## Sizes

A guest on a phone downloads the smaller copies: a room is 140 to 210 KB, and only the rooms near the current place on the page are fetched. The scroll films arrive picture by picture, the rough ones first, and a phone on a slow or metered connection gets every second or fourth picture only.
