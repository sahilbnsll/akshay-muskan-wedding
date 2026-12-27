# Carrying on from another computer

Last updated: 27 December 2026

A full redesign is under way on the branch `redesign`: decisions, audit and road map are in [redesign.md](redesign.md), how the site is built in [architecture.md](architecture.md), where every picture comes from in [assets.md](assets.md). `master` keeps the earlier finished site until the couple agrees to switch.

## Start

1. Install [Node.js LTS](https://nodejs.org) (version 22 or newer) and Git.
2. Then:

```
git clone https://github.com/sahilbnsll/akshay-muskan-wedding.git
cd akshay-muskan-wedding
git switch redesign
npm install
npm run dev
```

Open http://localhost:3000. If the repo is already there, `git pull` and `npm install` are enough.

Working with Claude Code? Open the folder and say: *"Read docs/HANDOVER.md and docs/NEXT_STEPS.md and carry on with the next step."* The rules below are also in `AGENTS.md`, which it reads by itself. The earlier chat does not travel with the repo.

## What the couple asked for (always applies)

- One long page. No separate pages, and every section flows into the next while scrolling.
- Never use the word "royal", in text, code or documents.
- No turban, veil or maang tikka on either character, in any outfit. Their original faces stay as they are.
- Never invent times, addresses, phone numbers or family names. Missing details show a polite line until they are filled in.
- Krishna Resort: only Lagan, Phere and Reception. Skyzza: Haldi and Mehendi on 15 February 2027, and most likely Bhaat (tentative). Phere and Reception are on 16 February 2027.
- No stock photos shown as the couple, no copyrighted music, no "thank you" for a wish unless it really was saved, and no made-up wishes on the wall.
- No RSVP: guests send their wishes instead, and all of them hang on the wishing wall, page by page.
- The quality bar: characters that move like living people (feet planted, weight, expressions; turning round the fire in the pheras), petals and garlands that look and move like real flowers, realistic models, perfectly smooth scrolling.
- **It is the invitation of both families.** Bride's and groom's side send the same link, so nothing may speak for one side only: name both families, give both the same space, and write "both our families".
- **Phones and tablets come first.** Most guests open it there. Every screen is designed, looked at and tested at phone and tablet sizes (upright and on its side) before a computer.
- Nothing is finished because it is good enough: compare it with the references in [redesign.md](redesign.md) and rework it until it holds up beside them.
- **Diyas, never candles.** The light in every room comes from diyas, tall brass samai lamps, lanterns and strings of bulbs, as at a real Indian wedding.
- Push every small working change to `redesign`. `master` is only changed when the couple agrees to switch. Helper agents for small separate parts are allowed again (27 December 2026).

## Where things stand

All parts below are built and on `redesign`. `master` has the version from before the redesign. **What is left to do, in order, is in [NEXT_STEPS.md](NEXT_STEPS.md).**

| | Part | Where it lives |
| --- | --- | --- |
| 1 | The doors with Akshay and Muskan standing together in front of them, equally tall; the Ganesha blessing and the invitation card | `src/components/opening`, `sections/Gate.tsx`, `sections/WelcomeRoom.tsx`, `src/app/opening.css` |
| 1b | Hindi or English, day or evening: two switches on the doors and in the header, both remembered | `palace/Switches.tsx`, `src/lib/speak.ts` with the words in `src/config/hindi.ts`, `src/lib/mood.ts` with the colours in `src/app/evening.css` |
| 2 | The walk into the courtyard and the flight to the resort, tied to the scroll | `src/components/ui`, `src/lib/scrollFilm.ts`, pictures in `public/assets/films` |
| 3 | The two living characters: skeleton, cloth, hair, faces, gestures, dances, walking, the circles round the fire | `src/lib/figure` (`gestures.ts`, `manners.ts` and `dances.ts` hold the movements, `cast.ts` says who does which one in which ceremony and section, how they pair up and how they answer each other, `actor.ts` acts it out, `gait.ts` walks), `src/lib/puppet.ts`, the shared beat in `src/lib/beat.ts` |
| 4 | Seven ceremonies on one stage, with their silk, gate, garland and lamp transitions. In each one a flower-framed board with its name, day and place, and one relative from each family beside the couple | `sections/CelebrationStage.tsx` (`GUESTS` says who stands where), `celebrations/Board.tsx`, `src/components/celebrations`, `src/app/celebrations.css` |
| 4b | The gathbandhan in the Phere: a cloth with weight, over the shoulder of each that is nearer to the other | `src/lib/figure/knot.ts`, `palace/Gathbandhan.tsx` |
| 4c | The rooms, the palace front and the doors, modelled in Blender | `scripts/blender`, pictures in `public/assets/backgrounds/palace` and `public/assets/palace` |
| 5 | Garlands and falling petals, from flowers modelled petal by petal | `src/lib/garland.ts`, `src/lib/petals.ts`, `scripts/blender/flowers.py` |
| 6 | Two places to find us, with travel. The map and the directions use the resort's full address (`mapsQuery` in `wedding.ts`). The page with the turning resort model and its photographs was taken out at the couple's wish: do not bring it back | `sections/VenueRooms.tsx`, `rooms/PlacePanel.tsx`, `rooms/Tickets.tsx` |
| 7 | Story, gallery, guest guide, farewell | `src/components/sections`, `src/components/rooms` |
| 7b | The letter for wishes and the wishing wall with its pages | `sections/WishLetter.tsx`, `sections/WishWall.tsx`, `src/lib/wishes.ts`, `src/lib/wishStore.ts`, `src/app/api/wishes` |
| 7c | Our Families: twelve relatives in six arches, each with their own face, wedding outfit and way of moving. Names and relations are in `wedding.ts` (`family`) | `sections/Families.tsx`, faces and hair in `scripts/characters/family`, outfits in `FAMILY` in `scripts/characters/studio/looks.mjs`, movements in `figure/cast.ts`, Komal with Avyukt in `figure/cradle.ts` and `figure/child.ts` |
| 7d | Everyone together on the palace steps around Akshay and Muskan, folding hands and waving guests in. The couple wants them close together, every face and outfit clearly visible, and Sahil in the top row with Vishal and Prachi | `sections/Together.tsx` (who stands where), words in `wedding.ts` (`family.together`) |
| 7e | Turning a phone or tablet, or changing the language, leaves the guest at the same place on the page | `src/lib/place.ts` |
| 8 | Rehearsal: a graphics chip needs a moment the first time it paints something new. While the doors are still shut, every kind of painting is practised once, out of sight, so scrolling never stops for it | `journey/Rehearsal.tsx` |

What only the couple can add (times, Lagan's date, Skyzza's address, their story, photos, a place to keep the wishes, hosting) is the checklist in `README.md`.

### Good to know before changing something

- **The family's customs.** The spelling is Lagan. The Baraat comes after the Phere and before the Reception, and its place is not known yet. In the Phere, Muskan leads four rounds and Akshay the last three (`firstLead` in `weddingEvents.ts`; some families do 3 and 4), their clothes are tied, and at the end she sits at his left. No garland on their backs.
- **The relatives.** The couple sent a picture, name and relation for each; nobody is invented. Avyukt is five months old, is cut out of the photo the couple sent of the two of them (`scripts/characters/family/source/avyukt.webp`), in the clothes of that photo, and is always on Komal's hip, cheek to cheek, as posed there. Komal stands beside Avdesh. The outline is traced by hand in `family/child.mjs`; where he sits is in `figure/child.ts`, and how she holds him in `figure/cradle.ts` and `kit.ts` (`cuddle`, `round`). A new relative: add them to `scripts/characters/family/people.mjs` and `FAMILY`, run `family/faces.mjs`, `figure/heads.mjs <name>`, `figure/paint.mjs`, `figure/bake.mjs <name>` and, with the site running, `figure/stills.mjs <name>`.
- **Many figures at once.** All of them are painted on one hidden sheet and cut out together, and where more than four are on screen they take turns (`sheet` and `share` in `figure/player.ts`). Taking pictures out of the graphics chip is the slow part.
- **The mehendi.** "Draw the mehendi" lets the two of them draw it on each other: he holds her hand and draws with a henna cone, then she draws on his. The view moves in to their hands meanwhile, and the pattern spreads out from the middle of the palm. The movements are in `src/lib/figure/mehendi.ts`, the order in `drawForEachOther` in `CelebrationStage.tsx`. Until a guest has drawn it their palms are bare in that room; afterwards, and in Phere, Baraat and Reception, both wear it (`HENNA` in `looks.mjs`). This replaced the panel with two large hands. Its files are taken out.
- **The relatives beside the couple.** In the Phere they are both fathers, Anil Singhal and Pawan Bansal.
- **Hindi.** Every English line needs its Hindi in `src/config/hindi.ts`. `switch.mjs` looks for lines that were left in English.
- **Movements are cast, not random.** No two parts of the page share a routine: give a new section a `role` in `figure/cast.ts`. Dances count in beats, not seconds, so they stay with the dhol. To look at one movement, copy `scripts/characters/figure/preview.tsx` to `src/app/zz-player/page.tsx` and open `/zz-player?look=baraat&who=groom&act=nagin&n=8&to=5` (git ignores that folder).

- **Phones come first.** A phone's own bars take 100 to 180 px, so look at short screens too: 360x560, 375x553, 390x664, 412x732 and 430x740.
- The couple is never placed by eye. In the courtyard film they are fitted between the words and the lower edge of the visible screen; on the ceremony stage `measure()` fits them under the title and above the card.
- No CSS `filter` or `mix-blend-mode` on anything that moves. They are what makes phones stutter. If you add a new kind of effect, add a sample of it to `Rehearsal.tsx`; `recipes.mjs` tells you when one is missing.
- `src/lib/figure/paint.ts` and `src/config/characterRigs.json` are written by scripts. Do not edit them by hand.

## Checks

Windows with Microsoft Edge. Each check opens its own hidden browser, so run them one at a time. The first number is any free port, the second the screen size. They use the site on port 3000; set `BASE=http://localhost:3055` to test the finished build instead.

```
npx next build
node scripts/checks/copy.mjs up                     # the finished build on port 3055 with a pretend sheet of wishes (then: down)
```

| Check | What it looks at |
| --- | --- |
| `phone.mjs 9801 360x560 390x664` | All the way down a phone: text cut off or too small, buttons small or covered. The ceremony names at the edge of their strip are meant to run off: the strip can be swiped |
| `sweep.mjs 9801 390x844 [reduce]` | Links land where they should, nothing wider than the screen, no broken pictures or console errors |
| `cards.mjs 9801 360x560 1366x768` | Every ceremony card fits its screen |
| `names.mjs`, `anchors.mjs`, `menu.mjs`, `jump.mjs` | Links, menu and moving between sections |
| `gate.mjs`, `open.mjs` | The doors and the invitation card, with keyboard and touch |
| `act.mjs`, `cel.mjs` | What the couple does in each ceremony, calendar files, directions |
| `gal.mjs`, `music.mjs` | Picture viewer, music, countdown |
| `wishes1.mjs`, `wall.mjs` | Sending a wish until it hangs on the wall, and turning the wall's pages. Port 3055 |
| `wishes0.mjs` | The letter while nothing is connected. Port 3055 after `copy.mjs up bare` |
| `calm.mjs`, `calm2.mjs` | Everything with reduced motion |
| `switch.mjs 9801 390x844` | The two switches: Hindi covers the whole page and fits, evening arrives, both are remembered |
| `boards.mjs` | The flowers round the ceremony boards are there, also when a ceremony is opened by its link |
| `knot.mjs` | The gathbandhan hangs calmly from the first moment, and both fathers are there |
| `turn.mjs 9801 820x1180` | Turning the device or changing the language keeps the place |
| `look.mjs out.jpg gate haldi story@.4 -- 390x844 820x1180` | Not a test: pictures of places side by side, one row for each screen size. `LANG_=hi` and `TONE=evening` show the other language and light |
| `smooth.mjs`, `recipes.mjs` | How even the scroll is, and what the rehearsal has missed |
| `pages.mjs out 390x664 0.8 12 6 0.82` | Photographs the whole page as contact sheets |

## Painting pictures again

The commands are in `README.md`. Rooms, palace front, doors and flowers are made with Blender (`scripts/blender`); a full-size room takes minutes. The flight to the resort, the frames, the lantern and the chandelier still come from the older painter in `scripts/palace`, which needs Windows with Edge and a graphics chip. That painter's large working pictures (`scripts/palace/out`, about 900 MB) are not in the repo; the finished ones the site uses are. Do not publish its old rooms, doors or flowers over the new ones. Changing `lib.glsl`, `scenes.glsl`, `fine.glsl` or `flights.mjs` makes `films.mjs` repaint a whole flight, so put new objects in their own file.
