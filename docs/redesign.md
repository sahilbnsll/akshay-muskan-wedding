# The redesign: decisions, audit and road map

Started on 27 December 2026 on the branch `redesign`. `master` keeps the finished site until the couple's side is happy to switch.

## Decided

| Question | Answer |
| --- | --- |
| Headwear | The couple's rule stays: no turban, sehra, veil, maang tikka or matha patti, in any outfit. Everything else may get richer: nath, earrings, necklaces, bangles, kamarbandh, payal |
| Faces | Everybody keeps their own face and likeness. Bodies, hands, hair, clothes, jewellery, light and movement are redone |
| Who | All characters: Akshay, Muskan and every relative, Avyukt included. More movements for all of them |
| Where | Every working step is pushed to `redesign`, not to `master` |
| Unchanged | The other rules in [HANDOVER.md](HANDOVER.md): one long page, wishes instead of RSVP, no invented details, no helper agents, the wording rule |

## The two invitations it is measured against

Sent by the family on 27 December 2026. They are inspiration: their pictures are not copied or used.

1. [inviteeq.wedding](https://www.instagram.com/p/Dey1_jsyRWV/), a scrolling invitation filmed on a phone (52 seconds). A sealed scroll unrolls at a tap, names stand over a painted palace, a garden with peacocks leads from one part to the next, doors open on the story, every ceremony is a picture in an arch followed by a gold-framed board, and two elephants close it.
2. [dreamdayinvites](https://www.instagram.com/p/DdgwsdBTrOM/), an animated film (86 seconds). Dancers in front of the palace doors, the parents with folded hands beside the invitation, then one full picture for each ceremony.

What makes the second one work, and what we take from it:

| What it does | What we do with it |
| --- | --- |
| Day, time and place stand on a board inside the picture, framed in flowers | A board hangs in every ceremony (`celebrations/Board.tsx`) |
| The couple acts in front of it: they dance, they are smeared with haldi, they hold hands at the fire | Movements belong to the ceremony; the two of them touch and answer each other |
| Guests stand and clap behind them, out of focus | Relatives in the background of the larger ceremonies |
| Lanterns, candles and flowers close to the camera, blurred | A layer of its own in front, modelled in Blender |
| One light idea in each room: morning gold, garden green, candles at night | One light idea per room |
| The camera moves in slowly the whole time | A slow push in while a room is resting |
| Bodies about six heads tall, soft skin light, cloth with real folds and weight | The target for the new bodies, under the faces we keep |

## What is there today

Next.js 16, React 19, TypeScript, Tailwind 4, GSAP with ScrollTrigger, Lenis. No Three.js: figures, petals and garlands are drawn by WebGL code written for this site. Rooms are still pictures; the two camera flights are rows of pictures tied to the scroll.

### Keep

- The one-page walk, its order, all wording and dates, and every working feature (wishes, wall, calendar files, directions, music, reduced motion, still pictures without WebGL).
- The faces: the artwork of each person laid over a 3D relief, with eyes, brows and mouth moved live.
- The skeleton, the planted feet, the cast list of who does what (`src/lib/figure/cast.ts`) and the shared drawing sheet that lets thirteen people move at once.
- Smooth scrolling and the rehearsal behind the closed doors.

### Improve or replace

| Part | What is weak | What to do |
| --- | --- | --- |
| Bodies | Two bodies for everybody, one male and one female, so relatives differ only in face and colour. Arms hang straight, necks are thin pegs under large heads, sleeves have no folds | Own build for each person (height, shoulders, age), better neck and shoulders, natural resting arms |
| Hands | Mitten-like at rest, fingers hardly separate | New hands with real finger shapes and nails |
| Clothes | Embroidery is printed flat; dupattas hang like boards; all skirts share one cone | Folds modelled in Blender, raised thread, dupattas with weight, different cuts for different people |
| Jewellery | Small and hard to read | Fewer, larger, properly lit pieces |
| Hair | A smooth shell from the side and back | Strand groups with depth, own styles kept |
| Rooms | Five of the eleven pictures are the same courtyard in other colours. Flower beds look like plastic balls. Light is even and orange everywhere | A room of its own for each ceremony, real flower shapes, one clear light idea per room |
| Sections | Many end in a panel with text on it | A composition of its own for each section |

### Findings to correct on the way

- `README.md` says the site uses Framer Motion. It is not installed.
- The Reception's soft light circles float in front of the couple.
- Open results of the full round of checks are listed under "Checks" below once it is finished.

## Technical direction

- **Stay on Next.js.** Nothing in the brief needs another framework.
- **Keep the site's own figure engine, change what it is fed.** The faces depend on it, and it already draws thirteen people within a phone's budget. New bodies are modelled in Blender and packed into the format the engine reads.
- **Three.js only where a scene needs a real camera** in a real space. It is not added before one does.
- **Rooms are modelled and lit in Blender**, delivered as layered pictures so they have depth on scroll without a heavy scene on a phone.

### Tools on this computer

Blender 5.3.1, Node 26. Blender paints on the processor (no usable graphics chip was found for Cycles), so full-size rooms take time. Windows blocks Blender's Draco library; models are exported without it and compressed afterwards. Do not switch the Windows protection off for this.

## Road map

1. Audit and checks of the present site
2. Research: at least 60 live sites, in `docs/design-research.md`
3. Visual direction and design system
4. Characters: one finished pair first, judged beside the present one, then everybody
5. More movements for everyone
6. Rooms, flowers and garlands
7. The opening, then every section in page order
8. Tests on every screen size, speed, accessibility
9. Final polish, `docs/architecture.md`, `docs/assets.md`, test report

## Checks

To be filled in when the full round is finished.
