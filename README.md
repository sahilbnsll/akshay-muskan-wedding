# Akshay & Muskan: a wedding invitation set in a palace

One long page that guests walk through by scrolling: the palace gate, the Ganesha blessing, the courtyard, your story, both families, seven
ceremonies, the resort, photos, guest information, a letter for their wishes, the wall where all wishes hang, and the farewell.

In English and Hindi, by day and in the evening.

Next.js, TypeScript, Tailwind CSS, GSAP with ScrollTrigger and Lenis. Rooms and flowers are modelled in Blender.

```
npm install
npm run dev      # http://localhost:3000
npm run build    # then: npm start
```

Carrying on from another computer: `docs/HANDOVER.md`. What is done and what comes next: `docs/NEXT_STEPS.md`. How it is built and why: `docs/architecture.md`. Where every picture comes from: `docs/assets.md`. The redesign is on the branch `redesign`; `master` keeps the earlier site until the couple agrees to switch.

## Edit your details

| File | What is in it |
| --- | --- |
| **`src/config/weddingEvents.ts`** | The seven ceremonies: date, start and end time, venue, description, outfits, colours |
| **`src/config/wedding.ts`** | Everything else: names, blessing, venues, story, both families, photos, travel, questions, contact, music, link preview |
| **`src/config/hindi.ts`** | The Hindi for every English line. If you change a line in the other two files, change it here too |

Anything still missing is written as `null` or in `[square brackets]`. Guests see a polite line such as "Time to be announced", never the brackets.

Before you share the link:

- [ ] Date for Lagan, and start and end times for all seven ceremonies, and the place for the Baraat (`startTime: "19:30"`)
- [ ] Bhaat is marked as tentative at Skyzza on 15 February. Remove `tentative` when it is certain
- [ ] Skyzza's address (`mapsQuery` in `wedding.ts`). Its directions button appears once this is set
- [ ] The address of Krishna Resort comes from the resort's Instagram page. Please check it
- [ ] The countdown moment (`date` in `wedding.ts`) once you know when Phere starts
- [ ] Your story, in your own words
- [ ] Gallery photos (put files in `public/assets/gallery/`, then set `src`)
- [ ] Travel, stay, parking and a contact name and phone
- [ ] A family member has read the Hindi
- [ ] Your own music (the current file is a short piece made for this site)
- [ ] A place to keep the wishes, such as a Google Sheet: `docs/WISHES_SETUP.md`
- [ ] `NEXT_PUBLIC_SITE_URL` on your host, so link previews work

## Links to a part of the page

`/#story` · `/#family` · `/#together` · `/#celebrations` · `/#lagan` `/#bhaat` `/#haldi` `/#mehendi` `/#phera` `/#baraat` `/#reception` · `/#venue` · `/#gallery` · `/#guide` · `/#wishes` · `/#wall`

`/?lang=hi` opens the page in Hindi.

## How it is built

- **Characters.** Your original faces and hair on two living 3D figures (`src/lib/figure/`), with outfits sculpted for this site (`scripts/characters/studio/`). They have bones, cloth that swings, feet that stay planted, and faces that blink, look around and smile. `moves.ts` holds every gesture, dance and act, and `gait.ts` the walking and the circles of the pheras. `<WeddingCharacters event="haldi" />` shows the right pair anywhere. A browser without WebGL 2 shows still pictures instead.
- **Ceremonies.** Each has a flower-framed board with its name, day and place, and one relative from each family beside the couple. In the Phere those are both fathers, and the gathbandhan is a cloth with weight (`src/lib/figure/knot.ts`). In the Mehendi the two of them draw it on each other's hands (`src/lib/figure/mehendi.ts`).
- **Two switches.** Hindi or English (`src/lib/speak.ts`), day or evening (`src/lib/mood.ts`), on the doors and in the header.
- **Flowers.** Modelled petal by petal (`scripts/blender/flowers.py`). Garlands are strung live from their pictures (`src/lib/garland.ts`) and swing with weight. The petals are small 3D shapes that fall and turn (`src/lib/petals.ts`).
- **Palace.** Every room is a picture of a 3D palace made for this site. The palace front, its doors and the upright ceremony rooms are modelled in Blender (`scripts/blender/`); the others are still from the older painter (`scripts/palace/`) and are being replaced. It is imagined, not a copy of a real palace.
- **Venue.** Krishna Resort is a separate 3D model (`scripts/palace/resort.glsl`) built from your photographs and the resort's own Instagram posts. Parts no photo shows clearly are a best guess.
- **Camera flights.** The walk into the courtyard and the flight to the resort are rows of pictures tied to the scroll (`src/lib/scrollFilm.ts`), not videos.
- **Hosting.** Needs a host that runs Next.js (such as Vercel), because sending and reading wishes uses a small server route.

## Painting the artwork again

Rooms, palace front and flowers need Blender 5.3. `<stencils>` and `<out>` are two empty folders of your choice. Run one at a time.

```
node scripts/blender/ornaments.mjs <stencils>                                                            # the ornaments on stone and cloth, once
blender -b --factory-startup -P scripts/blender/rooms.py -- <stencils> <out> haldi wide 600 40            # quick look at one room (tall or wide)
blender -b --factory-startup -P scripts/blender/rooms.py -- <stencils> <out> haldi tall 1600 36           # the same room in full
node scripts/blender/publish.mjs <out>                                                                   # finished rooms → public/assets
blender -b --factory-startup -P scripts/blender/gate.py -- <stencils> <out> tall 2200 36                  # palace front: tall, wide, door or portal
node scripts/blender/gate-publish.mjs <out>
blender -b --factory-startup -P scripts/blender/flowers.py -- <out>                                       # every flower, from eight sides
node scripts/blender/sheet.mjs <out>                                                                     # flowers → public/assets/decor
```

The walk into the courtyard for Blender is `scripts/blender/walk.py`; its command is in `docs/architecture.md`.

The flight to the resort and the figures need Windows with Microsoft Edge, which does the drawing.

```
node scripts/palace/films.mjs resort wide              # the flight to the resort → public/assets/films (wide or tall)
node scripts/characters/figure/bake.mjs haldi.groom    # his Haldi outfit as a living figure (no name: all of them)
node scripts/characters/figure/heads.mjs               # both heads
node scripts/characters/figure/paint.mjs               # colours and embroidery, after a change in studio/looks.mjs
node scripts/characters/figure/stills.mjs haldi        # the still pictures, from the living figures (dev server running)
node scripts/share.mjs                                 # the picture shown when the link is shared
```
