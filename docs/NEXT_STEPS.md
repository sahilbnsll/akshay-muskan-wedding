# What is done, and what comes next

Written on 27 December 2026, when work moved to the main computer. How to start, the couple's standing rules and where each part lives are in [HANDOVER.md](HANDOVER.md).

## Done

- **The journey.** One long page: palace doors, Ganesha blessing and invitation card, the walk into the courtyard, the story in four chapters, both families, everyone together, seven ceremonies, the resort, gallery, guest guide, the letter for wishes, the wishing wall and the farewell.
- **Akshay and Muskan** as living 3D figures with their own faces: outfits for every ceremony, about sixty movements cast for each section, walking, dancing on the beat, answers to each other. No garland on their backs, better side views.
- **Seven ceremonies.** Lagan, Bhaat, Haldi, Mehendi, Phere, Baraat and Reception, each with its own room, flowers, outfits and activity. In the Phere, Muskan leads four rounds and Akshay three, their clothes are tied, each round has its name and vow, and at the end she sits at his left.
- **Our Families** (`/#family`). Eleven relatives with their own faces, wedding outfits and movements, in six arches. Tap an arch and they dance. Komal stands beside Avdesh with Avyukt on the hip, posed like the couple's photo: cheek to cheek, his arm round her neck, her hands meeting under his legs.
- **Everyone together** (`/#together`). Both families on the palace steps around Akshay and Muskan. They fold their hands, open their arms and wave; tap and they all dance.
- **Smoother drawing.** All figures are painted on one sheet and copied out together. With thirteen figures on screen this laptop went from 117 to 17 milliseconds a picture.
- **Wishes instead of RSVP**, with a wall that has pages. The "look around the resort" section was removed as asked.

## Next, in this order

### 1. The full round of checks

It was stopped halfway because the site had changed. Run `bash scripts/checks/round.sh` on a quiet computer. What had passed: doors, menu and names on small phones, all links at 390x664, and everything with reduced motion on a laptop. Still open:

- 430x740: the round button at the end of the resort flight was reported as covered (`names.mjs`).
- 390x664: Escape did not close the picture viewer once (`gal.mjs`); 430x740: two gallery pictures had not faded in yet.
- 412x732: "Day and place" in Haldi was covered for a moment while scrolling (`phone.mjs`).
- 390x664: the calendar file of the Phere was not downloaded in the test (`act.mjs`).

The computer was overloaded at the time, so some of these may be false alarms. The new scene with everyone has only been looked at on 360x560, 390x664, 430x740 and 1366x700.

### 2. Polish

- Reception: the soft orange light circles float in front of the couple. Put them behind.
- Take the still pictures of all outfits again (`stills.mjs`, with the site running): the couple's heads, garlands and Akshay's Reception stole have changed since. Guests with reduced motion see these.
- Look through the couple's movements in the seated Haldi, Mehendi and Phere, the story, the guides and the farewell. Lagan, Bhaat, Mehendi, Baraat, Reception and the letter have been looked at.
- The flight to the resort still shows the 3D model of Krishna Resort. Ask the couple whether it should stay.

### 3. Only the couple can add

The checklist is in [README.md](../README.md): Lagan's date, all timings, the place for the Baraat, Skyzza's address, whether Bhaat is certain, their story, photos, music, a contact, a place to keep the wishes ([WISHES_SETUP.md](WISHES_SETUP.md)) and hosting. Please also confirm:

- Prachi was placed beside Vishal, as his wife.
- The Baraat is shown on 16 February, because it sits between Phere and Reception.
- The names and faces of the relatives, the baby included, are public with this repo and with the site.

## Looking at figures and scenes

With `npm run dev` running, on Windows with Edge:

```
node scripts/checks/look-together.mjs out.jpg 9761 - 3000,9000 390x664 1366x700      # everyone, 3 and 9 seconds after arriving
node scripts/checks/look-families.mjs out.jpg 390x664 0,1,2,3,4,5                    # the six arches
node scripts/checks/look-movements.mjs out.jpg 9771 lagan,bhaat,baraat 8 1000        # a row of moments for each ceremony
node scripts/checks/look-figure.mjs out.jpg komal:bride:herRestRock:2 1000 0,20,560,900
```

The last one needs `scripts/characters/figure/preview.tsx` copied to `src/app/zz-player/page.tsx`. Git ignores that folder; delete it before a final build.

## Not in the repo

- Wishes sent while testing on a computer stay in that computer's `data` folder. There is one on the old laptop.
- The painter's large working pictures (about 900 MB). They are only needed to repaint rooms.
