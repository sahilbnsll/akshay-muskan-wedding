# Test report

Tested on 27 December 2026 on the finished build (`next build`, `next start`) of the branch `redesign`, with Microsoft Edge on one Windows laptop at phone, tablet and computer sizes. **No real phone or tablet was used**: please open the site on two or three phones of the family, an older one among them, before the link goes out.

## Lighthouse, phone

| | Result | Aim |
| --- | --- | --- |
| Accessibility | 100 | 95 |
| Best practices | 96; the one finding (pictures a hair off their shape) was corrected afterwards | 95 |
| SEO | 100 | 95 |
| Performance score | not measured, the tool used here does not give it | 90 |

Loading, simulated phone with a processor four times slower on fast 4G: the main picture is there after 2.2 seconds (under 2.5 is good), nothing jumps while loading.

## Scrolling

Every frame timed while the whole page scrolls at 1500 pixels a second. Share of frames below 30 a second:

| | Before | After |
| --- | --- | --- |
| Phone size | 14% | 2% |
| Tablet size | 4% | 2% |
| Phere on a phone | 64% | 3% |

Measured again with the new walk into the courtyard, against the version from before it, in turns on the same laptop: the walk is the same (2% in both). The Phere came out at 10 to 39% before and 33 to 42% after, in both versions far above the 3% in the table. The runs differ more than the versions do, so no slowdown is shown, but the 3% was not reached again and the cause is not known. The Phere's own check now waits up to 24 seconds for a round instead of 14, because rounds took 10 to 16 seconds that day in both versions.

What made the difference: the silk between two rooms is one finished picture, relatives out of sight are not drawn, the stage writes only what changes. A simulation of a very weak phone stayed slow even with all pictures and figures removed, so it says little; `lib/lite.ts` halves the pace of everything decorative on devices that cannot keep up, without proof yet that it helps on a real one.

## The checks

| What | Sizes | Result |
| --- | --- | --- |
| Whole page: nothing cut off, too small or running over | 360x560, 390x664, 430x740, 768x1024, 820x1180, 1180x820 | pass |
| Doors, invitation card, keyboard | 360x560, 390x844, 820x1180 | pass |
| Menu, links, gallery | phone, tablet, 1366x700 | pass |
| Activity, calendar and details of all seven ceremonies | 390x664; Mehendi and Phere also 820x1180, Lagan and Phere also 1180x820 | pass |
| Mehendi: he draws, she draws, stopping halfway | phone, tablet | pass |
| Seven pheras and beginning again | phone | pass |
| Gathbandhan hangs steadily, both fathers there | phone, tablet | pass |
| Both relatives in sight in every ceremony | 390x844 and wide | pass |
| Flowers round every board; turning a tablet; changing the language | phone, tablet | pass |
| Hindi: nothing left in English, every line fits, English comes back | phone, tablet | pass. The strip of ceremonies runs over the edge on purpose, it can be swiped |
| Wishes, with a pretend store: refused, sending, saved, on the wall once | phone, tablet | passed; one later repeat on the phone size did not finish, because the pretend store did not answer. To be tested again with the real database |
| Reduced motion | 390x664 | pass |
| Music | 390x664 | plays, stops, plays again. On a busy computer the test may look too early |
| Rooms and clothes on mobile data (`rooms-load.mjs`, 2.5 s in each room) | 390x760, on the live address, daylight and evening | 400 KB/s: all seven there, no errors. 200 KB/s: rooms and clothes can be up to about ten seconds late for a guest who hurries down the page; until then a soft copy of the room stands in and the couple keep their earlier clothes on |

The last line was added after the live site showed empty rooms on phones: the walk film and the moving figures were ahead of the rooms in the queue. Test loading on the live address, a copy on the same computer is too fast to show it.

Not tested: Safari and iPhones, the real database for wishes (the couple sets it up).

## The audit

Seven reviews (code, safety, loading, content, movement, React, design) with the installed skills that fit this site. Corrected: the button that stayed locked after "Begin again", the mehendi camera that could stay close, timers of one ceremony reaching into the next, a tap lost while another jump was under way, a damaged link that broke the page, no page for errors, contrast and focus rings, announcements for screen readers, a stricter wishes form, link previews without an address, abrupt jumps, wording in both languages.

Open, for the couple to decide: see [NEXT_STEPS.md](NEXT_STEPS.md).
