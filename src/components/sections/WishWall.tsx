"use client";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { wedding } from "@/config/wedding";
import { calm } from "@/lib/journey";
import { gsap, stage } from "@/lib/motion";
import { onScreen } from "@/lib/onScreen";
import { WISHED, type Wish, type WishPage } from "@/lib/wishes";
import { Heading, PalaceButton, PalaceLink } from "../palace/pieces";
import { Room } from "../palace/Room";
import { CharacterGuide } from "../characters/CharacterGuide";
import { FlowerPicture } from "../rooms/FlowerPicture";
import { Garland } from "../rooms/Garland";

const { wishes: { endpoint, wall } } = wedding;
/** Notes on one page: two rows of three on a wide screen, a short stack on a phone. */
const WIDE = "(min-width: 700px)", sizeNow = () => (matchMedia(WIDE).matches ? wall.perPage : wall.perPageOnPhones);
const day = (at: string) => (at ? new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" }).format(new Date(at)) : "");
/** 1 … 4 [5] 6 … 12 */
const numbers = (page: number, pages: number) => { const keep = [1, page - 1, page, page + 1, pages].filter((n, i, a) => n >= 1 && n <= pages && a.indexOf(n) === i); return keep.flatMap((n, i) => { const gap = i ? n - keep[i - 1] : 1; return gap === 2 ? [n - 1, n] : gap > 2 ? [-n, n] : [n]; }); };

/** A wish on its slip of paper, pinned by the flower the guest chose. Long ones are folded and open with a tap. */
function Note({ w, i, fresh }: { w: Wish; i: number; fresh: boolean }) {
  const words = useRef<HTMLParagraphElement>(null), [long, setLong] = useState(false), [open, setOpen] = useState(false);
  useLayoutEffect(() => {
    const el = words.current!, look = () => { if (!el.classList.contains("is-open")) setLong(el.scrollHeight > el.clientHeight + 3); }; look();
    const o = new ResizeObserver(look); o.observe(el); return () => o.disconnect();
  }, []);
  return (
    <li className={`wish ${fresh ? "is-fresh" : ""}`} style={{ "--tilt": `${[-1.1, 0.8, -0.5, 1.2, -0.9, 0.6][i % 6]}deg` } as CSSProperties}>
      <article className="wish-paper" aria-labelledby={`by-${w.id}`}>
        <FlowerPicture kind={w.flower} view={i % 3} className="wish-pin" />
        <p ref={words} id={`wish-${w.id}`} className={`wish-text ${open ? "is-open" : ""} ${w.text.length < 70 ? "is-short" : ""}`} dir="auto">{w.text}</p>
        {long && <button type="button" className="wish-more" aria-expanded={open} aria-controls={`wish-${w.id}`} aria-describedby={`by-${w.id}`} onClick={() => setOpen(!open)}>{open ? "Fold it again" : "Read it all"}</button>}
        <footer><b id={`by-${w.id}`} dir="auto" data-raw>{w.name}</b>{(fresh || w.at) && <span>{fresh ? "Just now" : day(w.at)}</span>}</footer>
      </article>
    </li>
  );
}

/** Every wish guests have sent, the newest first, a page at a time. Only wishes that were really saved ever hang here. */
export function WishWall() {
  const root = useRef<HTMLDivElement>(null), list = useRef<HTMLUListElement>(null), ask = useRef(0), turning = useRef(false), page = useRef(1), want = useRef(1), size = useRef(6), tallest = useRef(0);
  const [data, setData] = useState<WishPage | null>(null), [mine, setMine] = useState<Wish[]>([]), [failed, setFailed] = useState(false), [busy, setBusy] = useState(false);

  const load = useCallback(async (to: number) => {
    const me = ++ask.current; want.current = to; setBusy(true); setFailed(false);
    const old = Array.from(list.current?.children ?? []), away = turning.current && old.length && !calm() ? gsap.to(old, { y: -18, opacity: 0, rotate: (i) => (i % 2 ? 2 : -2), duration: 0.26, stagger: 0.03, ease: "power2.in" }) : null;
    try {
      const [next] = await Promise.all([fetch(`${endpoint}?page=${to}&size=${size.current}`).then((r) => r.json() as Promise<WishPage>), away]);
      if (next?.ok !== true) throw 0;
      if (me === ask.current) { page.current = next.page; setData(next); setBusy(false); }
    } catch { if (me === ask.current) { away?.kill(); gsap.set(old, { clearProps: "all" }); turning.current = false; setFailed(true); setBusy(false); } }
  }, []);

  // The wall is asked for when the guest comes near it, and again after they have sent a wish of their own.
  useEffect(() => {
    size.current = sizeNow(); let near = false;
    const see = onScreen((e) => { if (!e.isIntersecting || near) return; near = true; see.disconnect(); void load(1); }, { rootMargin: "150% 0px" }); see.observe(root.current!);
    const wished = (e: Event) => { setMine((m) => [(e as CustomEvent<Wish>).detail, ...m]); near = true; see.disconnect(); turning.current = false; void load(1); };
    // Turning a phone sideways changes how many fit on a page: stay with the notes that were being read.
    const mq = matchMedia(WIDE), turned = () => { const first = (page.current - 1) * size.current, now = sizeNow(); if (now === size.current) return; size.current = now; tallest.current = 0; if (near) void load(Math.floor(first / now) + 1); };
    addEventListener(WISHED, wished); mq.addEventListener("change", turned);
    return () => { see.disconnect(); removeEventListener(WISHED, wished); mq.removeEventListener("change", turned); };
  }, [load]);

  // The new notes swing in from their pins. The wall keeps the height of its fullest page, so the buttons below do not jump about.
  useLayoutEffect(() => {
    // On the first and last page the arrow that was pressed is switched off: the other one takes the keyboard focus.
    if (document.activeElement?.matches(".pager-go:disabled")) root.current!.querySelector<HTMLElement>(".pager-go:not(:disabled)")?.focus({ preventScroll: true });
    const ul = list.current; if (!ul || !data) return;
    ul.style.minHeight = ""; tallest.current = Math.max(tallest.current, ul.offsetHeight); if (data.pages > 1) ul.style.minHeight = `${tallest.current}px`;
    const turn = turning.current; turning.current = false; if (calm()) return;
    const swing = () => gsap.fromTo(ul.children, { y: 26, opacity: 0, rotate: (i) => (i % 2 ? -5 : 5) }, { y: 0, opacity: 1, rotate: 0, duration: 0.95, stagger: 0.07, ease: "back.out(1.7)", transformOrigin: "50% 0%", clearProps: "transform,opacity" });
    if (turn) { swing(); return; }
    gsap.set(ul.children, { opacity: 0 }); const seen = onScreen((e) => { if (e.isIntersecting) { seen.disconnect(); swing(); } }, { rootMargin: "0px 0px -6% 0px" }); seen.observe(ul);
    return () => { seen.disconnect(); gsap.set(ul.children, { clearProps: "opacity" }); };
  }, [data]);

  function turnTo(to: number) {
    if (busy) return; turning.current = true; void load(to);
    // the next page is read from its top
    const top = root.current!.getBoundingClientRect().top + scrollY - 96; if (scrollY > top) { if (stage.lenis && !calm()) stage.lenis.scrollTo(top, { duration: 1 }); else scrollTo({ top, behavior: "instant" }); }
  }
  // what this guest has just sent is on the wall at once, even if the store needs a moment to show it
  const late = data ? mine.filter((m) => !data.wishes.some((w) => w.id === m.id)) : [], first = data?.page === 1, shown = data ? (first ? [...late, ...data.wishes].slice(0, Math.max(data.wishes.length, size.current)) : data.wishes) : [], total = (data?.total ?? 0) + (first ? late.length : 0), at = data?.page ?? 1, pages = data?.pages ?? 0;

  return (
    <Room id="wall" nav="wishes" scene="lake" tone="dark" label="wall-title">
      <div className="wrap">
        <div className="center"><Heading id="wall-title" title={wall.heading}><p>{wall.text}</p></Heading></div>
        <div ref={root} id="pinned" tabIndex={-1} className={`wall ${busy ? "is-busy" : ""}`} aria-busy={busy}>
          <Garland swags={5} drop={3} className="wall-garland" />
          {shown.length > 0 && <p className="wall-count" role="status">{`${pages > 1 ? `Page ${at} of ${pages}, ` : ""}${total} ${total === 1 ? "wish" : "wishes"} so far`}</p>}
          {!data && !failed && <ul className="wishes" aria-hidden>{[0, 1, 2].map((i) => <li key={i} className="wish is-blank"><span className="wish-paper"><i /><i /><i /></span></li>)}</ul>}
          {shown.length > 0 && <ul ref={list} role="list" className="wishes" aria-label="Wishes from guests">{shown.map((w, i) => <Note key={w.id} w={w} i={i} fresh={mine.some((m) => m.id === w.id)} />)}</ul>}
          {data && !shown.length && <div className="wall-empty"><FlowerPicture kind="marigold" /><FlowerPicture kind="rose" /><FlowerPicture kind="jasmine" /><h3>{wall.empty.title}</h3><p>{wall.empty.text}</p></div>}
          {failed && <div className="wall-empty" role="alert"><p>The wishes could not be brought in just now.</p><PalaceButton look="gold" onClick={() => { root.current!.focus({ preventScroll: true }); void load(want.current); }}>Try again</PalaceButton></div>}
          {pages > 1 && (
            <nav className="pager" aria-label="Pages of wishes">
              <button type="button" className="pager-go" aria-label="Newer wishes" disabled={at <= 1} onClick={() => turnTo(at - 1)}><ChevronLeft aria-hidden /></button>
              <p className="pager-at" aria-hidden>{at} <i>of</i> {pages}</p>
              <ol>{numbers(at, pages).map((n) => <li key={n}>{n < 0 ? <span aria-hidden>…</span> : <button type="button" aria-label={`Page ${n}`} aria-current={n === at ? "page" : undefined} onClick={() => n !== at && turnTo(n)}>{n}</button>}</li>)}</ol>
              <button type="button" className="pager-go" aria-label="Older wishes" disabled={at >= pages} onClick={() => turnTo(at + 1)}><ChevronRight aria-hidden /></button>
            </nav>
          )}
        </div>
        <div className="center wall-add"><PalaceLink href="#wishes">{shown.length ? "Add your wishes" : "Send your wishes"}</PalaceLink></div>
        <CharacterGuide who="groom" look="mehendi" side="left" mood="talk" role="wall">{shown.length ? wall.guide : wall.empty.guide}</CharacterGuide>
      </div>
    </Room>
  );
}
