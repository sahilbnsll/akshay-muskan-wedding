# Akshay & Muskan: wedding invitation

Next.js, TypeScript, Tailwind CSS, GSAP with ScrollTrigger, and Lenis.

```
npm install
npm run dev      # http://localhost:3000
npm run build    # then: npm start
```

## Edit your details

Everything is in **`src/config/wedding.ts`**: names, date, venue, events, story, photos, travel, contact, music, videos.
Text in `[square brackets]` is a placeholder and shows with a dashed underline until you replace it.

**The bride's dress** is one word, `brideDress`, at the top of that file. See `docs/dress-options.jpg` for the choices and `docs/BRIDE_OUTFIT_PROMPTS.md` for a completely new outfit.

Before you share the link:

- [ ] Phere and Reception timings (`startTime`, for example `"19:30"`), and the countdown moment (`date`)
- [ ] Four story chapters
- [ ] Gallery photos (put files in `public/assets/gallery/`, then set `src`)
- [ ] Venue address or landmark, travel and hotel details
- [ ] Contact name and phone
- [ ] Your own music (the current file is a placeholder)
- [ ] RSVP storage: `docs/RSVP_SETUP.md`
- [ ] `NEXT_PUBLIC_SITE_URL` on your host

## Good to know

- **Characters.** `src/lib/puppet.ts` animates your artwork by gently warping it. The artwork is not redrawn. If you replace the images, re-measure the eye and neck positions in `RIGS`.
- **Videos.** None exist yet. See `VIDEO_ASSETS.md` for prompts and how to add them.
- **Hosting.** Needs a host that runs Next.js (such as Vercel), because the RSVP form uses a small server route.
- **Artwork scripts.** `npm run assets` rebuilds the cut-outs, flowers and placeholder music.
