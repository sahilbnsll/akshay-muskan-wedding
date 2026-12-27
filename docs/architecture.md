# How the site is built, and why

## In short

One long page made with Next.js 16, React 19, TypeScript and Tailwind 4. Movement is GSAP with ScrollTrigger, smooth scrolling is Lenis. The living figures are drawn by a small WebGL engine written for this site. Rooms and buildings are modelled in Blender and shown as pictures.

## What was decided in the redesign

| Question | Decision | Why |
| --- | --- | --- |
| Change the framework? | No. Next.js stays | It serves the page as finished HTML, so names, dates and places are there before any script runs, and it already carries the wishes and calendar links. Moving would have cost weeks and shown nothing to a guest |
| Three.js or React Three Fiber? | Neither | Thirteen people have to move at once on a phone. The site's own engine paints all of them on one sheet and does only that. A general 3D library would add weight and a second drawing surface |
| Rooms in live 3D? | No, painted beforehand | Soft shadows, thousands of flowers and light through cloth take minutes for one picture. A finished picture shows that quality on a cheap phone and costs 150 to 250 KB |
| Scroll films as video? | No, as numbered pictures | A phone can show any picture at once, forwards and backwards. A video has to work its way to each moment. Pictures also arrive in passes, so scrolling works long before all of them are there |
| New faces? | No | The couple's own faces and the relatives' faces stay. Bodies, hands, cloth, folds, jewellery and light were rebuilt around them |
| Animation library for buttons and cards? | CSS and GSAP | Both are there already |
| Two languages | One page, translated in place | A guest can switch at any moment without losing the place on the page. The link stays the same for everybody |

## From the door to the farewell

`src/app/page.tsx` lists the sections in order. Each section names the room it plays in (`data-scene`). `components/journey/Journey.tsx` keeps the rooms on one fixed stage behind the page and walks from one to the next through a carved arch. The seven ceremonies share a stage of their own, `sections/CelebrationStage.tsx`.

## The parts

| Part | Where | Worth knowing |
| --- | --- | --- |
| Figures | `src/lib/figure` | `rig.ts` moves the bones, `body.ts` shades skin and cloth, `moves.ts` collects every movement, `cast.ts` says who does what in which section, `actor.ts` acts it out, `player.ts` paints everybody on one sheet |
| Gathbandhan | `figure/knot.ts`, `palace/Gathbandhan.tsx` | A real little cloth: 17 points with weight. It lies over the shoulder nearer to the other one and follows both of them round the fire |
| Garlands and petals | `lib/garland.ts`, `lib/petals.ts` | Strings that swing, strung from pictures of modelled flowers |
| Scroll films | `lib/scrollFilm.ts`, `components/ui` | The camera path is in `config/flights.json`. The figures and the last door are placed by it, so film and page must be painted from the same path |
| Languages | `config/hindi.ts`, `lib/speak.ts` | The dictionary holds each English line and its Hindi. Anything added to the page later is translated as it appears. `?lang=hi` opens the page in Hindi |
| Day and evening | `lib/mood.ts`, `app/evening.css` | One attribute on the page. The change opens like a circle from the switch |
| Wishes | `app/api/wishes`, `lib/wishStore.ts` | See [WISHES_SETUP.md](WISHES_SETUP.md). A wish is only thanked for when it was really saved |
| Everything about the wedding | `config/wedding.ts`, `config/weddingEvents.ts` | Names, dates and places live only here |

## Phones first

- Every room and film exists twice, upright and wide, each with a lighter copy for small screens. Nothing is cropped from the other shape.
- Figures and boards are measured, not placed by eye: they fit between the menu and the buttons on every screen.
- Only what is near the screen runs. Figures, garlands and petals rest when they cannot be seen.
- The first time a graphics chip paints something new it needs a moment. `journey/Rehearsal.tsx` practises everything behind the closed doors, so scrolling never waits for it.
- With reduced motion switched on nothing scrubs, floats or walks, and every fact is still there. Without WebGL each figure is shown as a still picture.

## Making pictures again

Blender 5.3 and Node are needed. `<stencils>` is any empty folder.

```
node scripts/blender/ornaments.mjs <stencils>                                                                  # the ornaments that go on stone and cloth
blender -b --factory-startup -P scripts/blender/rooms.py -- <stencils> <out> haldi tall 1600 36                 # one room, upright or wide
node scripts/blender/publish.mjs <out>                                                                          # rooms into the site
blender -b --factory-startup -P scripts/blender/gate.py -- <stencils> <out> tall 2200 36                        # palace front: tall, wide, door or portal
node scripts/blender/gate-publish.mjs <out>
blender -b --factory-startup -P scripts/blender/walk.py -- <stencils> <out> tall 1534 14                        # every picture of the walk into the courtyard
```

A room takes four to eight minutes on this laptop, the whole walk several hours. Figures: `scripts/characters/figure/bake.mjs`, then `paint.mjs` and `stills.mjs`.

## What loads first

1. The room the guest is in, and the still pictures of the couple's clothes in it.
2. The other ceremony rooms, one after the other, from about fourteen screens before the ceremonies (`fetchRooms` in `Room.tsx`).
3. The scroll films and the moving figures (`priority: "low"`). A film the guest has walked past stops loading.

The live server sends everything at once, whatever the browser calls urgent, so the page keeps its own queue (`src/lib/line.ts`): the moving figures wait while a room or the still clothes are on the way (at most twelve seconds each), then come four at a time, the newest first.

Every room also has a tiny soft copy in `src/config/roomSketches.json`, so it is never empty. When a room is repainted, make its copy again. Pictures are kept by the browser for a day (`next.config.ts`), so a repainted picture under the same name can take a day to reach a guest who has already been here. The films carry a number in their address for this: raise `EDITION` in `scrollFilm.ts` when one is painted again, or a guest gets two walks mixed.
