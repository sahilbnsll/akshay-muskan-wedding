# Carrying on from another computer

Last updated: 27 December 2026

## Start

1. Install [Node.js LTS](https://nodejs.org) (version 22 or newer) and Git.
2. Then:

```
git clone https://github.com/sahilbnsll/akshay-muskan-wedding.git
cd akshay-muskan-wedding
npm install
npm run dev
```

Open http://localhost:3000. If the repo is already there, `git pull` and `npm install` are enough.

Working with Claude Code? Open the folder and say: *"Read docs/HANDOVER.md and carry on with the next step."* The rules below are also in `AGENTS.md`, which it reads by itself. The earlier chat does not travel with the repo.

## What the couple asked for (always applies)

- One long page. No separate pages, and every section flows into the next while scrolling.
- Never use the word "royal", in text, code or documents.
- No turban, veil or maang tikka on either character, in any outfit. Their original faces stay as they are.
- Never invent times, addresses, phone numbers or family names. Missing details show a polite line until they are filled in.
- Krishna Resort: only Lagun, Phere and Reception. Skyzza: Haldi and Mehendi on 15 February 2027, and most likely Bhaat (tentative). Phere and Reception are on 16 February 2027.
- No stock photos shown as the couple, no copyrighted music, no RSVP "saved" message unless it really was saved.
- The quality bar: characters that move like living people (feet planted, weight, expressions; turning round the fire in the pheras), petals and garlands that look and move like real flowers, realistic models, perfectly smooth scrolling.
- Work on one task at a time, without helper agents. Push every small working change to `master`.

## Where things stand

| | Step | State |
| --- | --- | --- |
| 1 | Outfits, venues, rooms, the opening with the Ganesha blessing | Done |
| 2 | Real 3D petals (`src/lib/petals.ts`) | Done. Whole marigolds that fall in Haldi still need their picture: set `TURNING` to `true` once `public/assets/decor/marigold-turn.webp` exists |
| 3 | Garlands and flowers that look real | **Next.** Today they are drawings: `opening/Toran.tsx`, `celebrations/Flora.tsx`, `rooms/art.tsx`, `ProgressGarland.tsx`. Plan: paint real blooms with the palace painter (a new `scripts/palace/flowers.glsl`), then hang them on ropes that swing with weight |
| 4 | Pheras: walk a true circle round the fire, bodies turning, feet planted | To do (`scripts/characters/studio/acts.mjs`, `celebrations/CelebrationStage.tsx`) |
| 5 | Real dancing, jumping, gestures and expressions | To do (same studio) |
| 6 | Camera flights and the turning resort model | Wide flight pictures done. To do: `node scripts/palace/films.mjs arrival tall 1` and `… resort tall 1` (in-between phone pictures), the three photo frames at full size |
| 7 | Polish the menu, cards, buttons and footer | To do |
| 8 | Every scroll and transition perfectly smooth | To do. Also: garland drawings make the page heavy (step 3 fixes this) |
| 9 | Test all screens, speed and interactions | To do (see below) |
| 10 | Clean-up, final build | To do: unused old pictures, `favicon.ico`, `VIDEO_ASSETS.md`, `README.md`, then `npm run build` |

`README.md` lists the details the couple still has to give (times, Lagun's date, Skyzza's address, RSVP storage, hosting).

## Checks

Windows with Microsoft Edge; the site must be running. Each one opens its own hidden browser, so run them one at a time. The first number is any free port.

```
node scripts/checks/sweep.mjs 9801 390x844          # whole page: overflow, small buttons, broken pictures, console errors
node scripts/checks/sweep.mjs 9802 1440x900 reduce  # the same with reduced motion
node scripts/checks/anchors.mjs 9803 390x844        # every link to a section lands in the right place
node scripts/checks/gate.mjs 9804                   # the doors, the blessing card and the way in
node scripts/checks/copy.mjs up                     # a private copy on port 3055 with a pretend RSVP sheet (then: down)
```

`rsvp0`, `rsvp1`, `gal`, `menu`, `music`, `calm`, `calm2`, `cel`, `act` and `jump` were written when the site had separate pages. Some of their expectations still need updating to the single page.

## Painting pictures again

The commands are in `README.md`. They need Windows with Edge and a graphics chip, and full-size rooms take minutes each. The painter's large working pictures (`scripts/palace/out`, about 900 MB) are not in the repo; the finished ones the site uses are. Changing `lib.glsl`, `scenes.glsl` or `flights.mjs` makes `films.mjs` repaint a whole flight, so put new objects in their own file.
