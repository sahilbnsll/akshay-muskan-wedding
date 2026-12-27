# What is done, and what comes next

Last updated: 27 December 2026. This is about the branch `redesign`; `master` keeps the earlier site. How to start, the couple's standing rules and where each part lives are in [HANDOVER.md](HANDOVER.md).

## Done

- **The journey.** One long page: palace doors, Ganesha blessing and invitation card, the walk into the courtyard, the story in four chapters, both families, everyone together, seven ceremonies, the resort, gallery, guest guide, the letter for wishes, the wishing wall and the farewell.
- **Akshay and Muskan** as living 3D figures with their own faces: outfits for every ceremony, about sixty movements cast for each section, walking, dancing on the beat, answers to each other. No garland on their backs, better side views.
- **Seven ceremonies.** Lagan, Bhaat, Haldi, Mehendi, Phere, Baraat and Reception, each with its own room, flowers, outfits and activity. In the Phere, Muskan leads four rounds and Akshay three, their clothes are tied, each round has its name and vow, and at the end she sits at his left.
- **Draw the mehendi**, first version. The two of them draw it on each other's hands: first he on hers, then she on his. Then they hold up their palms, and the mehendi stays on. The panel with two large hands is gone.
- **Our Families** (`/#family`). Eleven relatives with their own faces, wedding outfits and movements, in six arches. Tap an arch and they dance. Komal stands beside Avdesh with Avyukt on the hip, posed like the couple's photo: cheek to cheek, his arm round her neck, her hands meeting under his legs.
- **Everyone together** (`/#together`). Both families close together on the palace steps around Akshay and Muskan, in three evenly spaced rows: Sahil, Vishal and Prachi at the top, the four husbands in the middle. They fold their hands, open their arms and wave; tap and they all dance.
- **Smoother drawing.** All figures are painted on one sheet and copied out together. With thirteen figures on screen this laptop went from 117 to 17 milliseconds a picture.
- **Wishes instead of RSVP**, with a wall that has pages. The "look around the resort" section was removed as asked.

### New in the redesign

- **Rooms.** The upright pictures (phones) of all seven ceremony rooms, and the palace front and its doors in both shapes, modelled in Blender.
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

### 1. Pictures still to come

- New pictures of the hall, the courtyard and the lake, and the repainted walk into the courtyard, are being painted. The site shows the earlier ones until then.
- The wide pictures (computers, tablets on their side) of the seven ceremony rooms are still the earlier ones.
- The new passage arch is modelled (`gate.py`, `portal`), but `palace/portal.webp` is still the earlier one.

### 2. The full round of checks, before the link goes out

The findings that were open (the round button at the end of the resort flight, the picture viewer, "Day and place" in Haldi, the Phere's round counter and calendar file) were checked again one by one on the finished build. None was a fault in the site: the laptop had been overloaded, and three tests were looking at the wrong element. Those tests are corrected.

The full round on every screen size has not been run since the families were added, so not on the redesign either. Once the pictures are in: `bash scripts/checks/round.sh` on the finished build, on a quiet computer, and the speed tests. Write the results into [redesign.md](redesign.md).

### 3. Polish

- Done: the Reception's light circles are behind the couple.
- Finish the drawing of the mehendi. Look at it with `look-mehendi.mjs` (below).
- Look through the couple's movements in the seated Haldi, Mehendi and Phere, the story, the guides and the farewell. Lagan, Bhaat, Mehendi, Baraat, Reception and the letter have been looked at.
- The flight to the resort still shows the 3D model of Krishna Resort. Ask the couple whether it should stay.

### 4. Only the couple and their families can do

The checklist is in [README.md](../README.md): Lagan's date, all timings, the place for the Baraat, Skyzza's address, whether Bhaat is certain, their story, photos, music, a contact, a place to keep the wishes ([WISHES_SETUP.md](WISHES_SETUP.md)) and hosting. Please also:

- Let a family member read the Hindi, all of it (`src/config/hindi.ts`, or the page with `?lang=hi`).
- Say when `redesign` may replace `master`.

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
