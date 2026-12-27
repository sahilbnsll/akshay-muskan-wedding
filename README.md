# Akshay & Muskan: a wedding invitation set in a palace

One long page that guests walk through by scrolling: the palace gate, the Ganesha blessing, the courtyard, your story, both families, seven
ceremonies, the resort, photos, guest information, a letter for their wishes, the wall where all wishes hang, and the farewell.

Next.js, TypeScript, Tailwind CSS, GSAP with ScrollTrigger, Lenis and Framer Motion.

```
npm install
npm run dev      # http://localhost:3000
npm run build    # then: npm start
```

Carrying on from another computer: `docs/HANDOVER.md`. What is done and what comes next: `docs/NEXT_STEPS.md`.

## Edit your details

| File | What is in it |
| --- | --- |
| **`src/config/weddingEvents.ts`** | The seven ceremonies: date, start and end time, venue, description, outfits, colours |
| **`src/config/wedding.ts`** | Everything else: names, blessing, venues, story, both families, photos, travel, questions, contact, music, link preview |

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
- [ ] Your own music (the current file is a short piece made for this site)
- [ ] A place to keep the wishes, such as a Google Sheet: `docs/WISHES_SETUP.md`
- [ ] `NEXT_PUBLIC_SITE_URL` on your host, so link previews work

## Links to a part of the page

`/#story` · `/#family` · `/#together` · `/#celebrations` · `/#lagan` `/#bhaat` `/#haldi` `/#mehendi` `/#phera` `/#baraat` `/#reception` · `/#venue` · `/#gallery` · `/#guide` · `/#wishes` · `/#wall`

## How it is built

- **Characters.** Your original faces and hair on two living 3D figures (`src/lib/figure/`), with outfits sculpted for this site (`scripts/characters/studio/`). They have bones, cloth that swings, feet that stay planted, and faces that blink, look around and smile. `moves.ts` holds every gesture, dance and act, and `gait.ts` the walking and the circles of the pheras. `<WeddingCharacters event="haldi" />` shows the right pair anywhere. A browser without WebGL 2 shows still pictures instead.
- **Flowers.** Garlands are strung live from pictures of modelled flowers (`src/lib/garland.ts`) and swing with weight. The petals are small 3D shapes that fall and turn (`src/lib/petals.ts`).
- **Palace.** Every room is a picture of a 3D palace made for this site (`scripts/palace/`). It is imagined, not a copy of a real palace.
- **Venue.** Krishna Resort is a separate 3D model (`scripts/palace/resort.glsl`) built from your photographs and the resort's own Instagram posts. Parts no photo shows clearly are a best guess.
- **Camera flights.** The walk into the courtyard and the flight to the resort are rows of pictures tied to the scroll (`src/lib/scrollFilm.ts`), not videos.
- **Hosting.** Needs a host that runs Next.js (such as Vercel), because sending and reading wishes uses a small server route.

## Painting the artwork again

Windows with Microsoft Edge, which does the drawing. Run one at a time.

```
node scripts/palace/fine.mjs haldi-wide .3 preview     # quick look at one room, saved in the folder "preview"
node scripts/palace/fine.mjs haldi-wide                # the same room at full size
node scripts/palace/publish.mjs                        # finished rooms, doors and frames → public/assets
node scripts/palace/films.mjs arrival wide             # a camera flight → public/assets/films (arrival or resort, wide or tall)
node scripts/characters/figure/bake.mjs haldi.groom    # his Haldi outfit as a living figure (no name: all of them)
node scripts/characters/figure/heads.mjs               # both heads
node scripts/characters/figure/paint.mjs               # colours and embroidery, after a change in studio/looks.mjs
node scripts/characters/figure/stills.mjs haldi        # the still pictures, from the living figures (dev server running)
node scripts/share.mjs                                 # the picture shown when the link is shared
```
