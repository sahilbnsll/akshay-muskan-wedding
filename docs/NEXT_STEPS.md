# What is done, and what comes next

Last updated: 27 December 2026. The redesign is on `master` and live; new work is tried on `redesign` first. How to start, the couple's standing rules and where each part lives are in [HANDOVER.md](HANDOVER.md).

## Done

- **The journey.** One long page: palace doors, Ganesha blessing and invitation card, the walk into the courtyard, the story in four chapters, both families, everyone together, seven ceremonies, the resort, gallery, guest guide, the letter for wishes, the wishing wall and the farewell.
- **Akshay and Muskan** as living 3D figures with their own faces: outfits for every ceremony, about sixty movements cast for each section, walking, dancing on the beat, answers to each other. No garland on their backs, better side views.
- **Seven ceremonies.** Lagan, Bhaat, Haldi, Mehendi, Phere, Baraat and Reception, each with its own room, flowers, outfits and activity. In the Phere, Muskan leads four rounds and Akshay three, their clothes are tied, each round has its name and vow, and at the end she sits at his left.
- **Draw the mehendi.** The two of them draw it on each other's hands: first he on hers, then she on his. Then they hold up their palms, and the mehendi stays on. The panel with two large hands is gone.
- **Our Families** (`/#family`). Eleven relatives with their own faces, wedding outfits and movements, in six arches. Tap an arch and they dance. Komal stands beside Avdesh with Avyukt on the hip, posed like the couple's photo: cheek to cheek, his arm round her neck, her hands meeting under his legs.
- **Everyone together** (`/#together`). Both families close together on the palace steps around Akshay and Muskan, in three evenly spaced rows: Sahil, Vishal and Prachi at the top, the four husbands in the middle. They fold their hands, open their arms and wave; tap and they all dance.
- **Smoother drawing.** All figures are painted on one sheet and copied out together. With thirteen figures on screen this laptop went from 117 to 17 milliseconds a picture.
- **Wishes instead of RSVP**, with a wall that has pages. The "look around the resort" section was removed as asked.

### New in the redesign

- **Rooms.** All seven ceremony rooms, hall, courtyard and lake, the palace front, its doors and the passage arch, modelled in Blender, upright and wide.
- **The walk into the courtyard**, 96 pictures upright and 96 wide, painted in Blender like the rooms. On small tablets the couple wait just inside the door, so their shoes are never cut off.
- **Loading.** Rooms and clothes come first, a soft copy of each room is there at once ([architecture.md](architecture.md)).
- **Flowers.** Garlands, boards and petals use flowers modelled petal by petal.
- **At the doors** Akshay and Muskan stand together, equally tall. The invitation speaks for both families.
- **Hindi and English, day and evening**, with switches on the doors and in the header.
- **A board in every ceremony**, framed in flowers, with its name, day and place.
- **Relatives beside the couple**: one from each family in every ceremony, both fathers in the Phere.
- **The gathbandhan** lies over their nearer shoulders and hangs like cloth.
- **Figures.** Taller, with smaller hands, deeper folds and 26 new movements.
- **Map and directions** go to the resort's full address.
- **Turning the device or changing the language** keeps the guest's place.
- **Reception.** The soft light circles float behind the couple.
- **Research and documents**: 81 live sites in [design-research.md](design-research.md), [architecture.md](architecture.md), [assets.md](assets.md).

## Next, in this order

### 1. Before the link goes out

- **Public or not:** relatives' names and faces, the baby's included, are public with this repo. Search engines may also list the site; say so if they should not (one line in `layout.tsx`).
- **Real phones.** Open the site on a few phones of the family, an older one among them.

### 2. Nice to have

- The flight to the resort is still made with the older painter, after the real building. Ask the couple whether it should stay.
- Leftovers that no page uses: `Text.tsx`, `utils.ts`, `OrnamentalCard` with its styles, `field-chosen.svg`, `frame-gold.svg`, `frame-champagne.svg`. They cost guests nothing.
- Wishes appear at once. An approval column in the sheet would let the family read them first.

### 3. Only the couple and their families can do

The checklist is in [README.md](../README.md): Lagan's date, all timings, the place for the Baraat, Skyzza's address, whether Bhaat is certain, their story, photos, music, a contact, a place to keep the wishes ([WISHES_SETUP.md](WISHES_SETUP.md)) and hosting. Please also:

- Let a family member read the Hindi, all of it (`src/config/hindi.ts`, or the page with `?lang=hi`).

And confirm:

- Prachi was placed beside Vishal, as his wife.
- The Baraat is shown on 16 February, because it sits between Phere and Reception.
- The names and faces of the relatives, the baby included, are public with this repo and with the site.

## Looking at figures and scenes

With `npm run dev` running, on Windows with Edge:

```
node scripts/checks/look.mjs out.jpg gate lagan phera -- 390x844 820x1180                  # any places side by side
node scripts/checks/look-mehendi.mjs out.jpg 9881 390x844                             # the two of them drawing the mehendi
node scripts/checks/look-together.mjs out.jpg 9761 - 3000,9000 390x664 1366x700      # everyone, 3 and 9 seconds after arriving
node scripts/checks/look-families.mjs out.jpg 390x664 0,1,2,3,4,5                    # the six arches
node scripts/checks/look-movements.mjs out.jpg 9771 lagan,bhaat,baraat 8 1000        # a row of moments for each ceremony
node scripts/checks/look-figure.mjs out.jpg komal:bride:herRestRock:2 1000 0,20,560,900
```

The last one needs `scripts/characters/figure/preview.tsx` copied to `src/app/zz-player/page.tsx`. Git ignores that folder; delete it before a final build.

## Not in the repo

- Wishes sent while testing on a computer stay in that computer's `data` folder. There is one on the old laptop.
- The painter's large working pictures (about 900 MB). They are only needed to repaint rooms.
