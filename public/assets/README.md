# Asset folders

| Folder | What goes in it |
| --- | --- |
| `bride-chibi.png`, `groom-chibi.png` | Transparent cut-outs of your characters, made from the couple artwork |
| `characters/original/` | A lighter copy of the original groom |
| `characters/<outfit>/` | Still pictures: `groom.webp`, `bride.webp` and `couple.webp` for `couture` (gate, story, farewell), `lagan`, `bhaat`, `haldi`, `mehendi`, `phera`, `baraat` and `reception` |
| `characters/family/` | Still pictures of the relatives, one each |
| `characters/figure/` | The living figures: bodies and clothes (`.bin`, with a lighter `-s` copy), both heads, faces and embroidery. Made by `scripts/characters/figure/` |
| `couple/` | The original couple artwork, and any couple photographs |
| `gallery/` | Your photos. Point to them from `gallery` in `src/config/wedding.ts` |
| `backgrounds/palace/` | The palace front (`gate`) and the rooms, each in a portrait (`-tall`) and landscape (`-wide`) version, with a lighter `-m` copy for smaller screens. The palace front and the portrait ceremony rooms are modelled in Blender (`scripts/blender`); the landscape ones, `hall`, `court` and `lake` are still the earlier pictures |
| `backgrounds/share-palace.jpg` | The picture shown when the link is shared |
| `films/` | The frames of the two camera flights |
| `palace/` | Doors (Blender), the passage arch (`portal.webp`, still the earlier one), frames, lanterns and chandelier |
| `videos/` | Empty. Finished clips would go here, see `VIDEO_ASSETS.md` in the main folder |
| `decor/` | The flowers every garland and board is made from and the turning marigolds for the petals, modelled petal by petal (`scripts/blender/flowers.py`), and the things in the rooms |
| `ui/` | Borders, paper and the small garland |
| `rooms/`, `opening/` | Drawn ornaments: arch rims, the sky lantern, the border of the invitation card |
| `audio/` | Background music. The current file is a placeholder composed for this site |
