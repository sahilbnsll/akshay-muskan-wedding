"use client";
import type { Ref } from "react";
import { wedding } from "@/config/wedding";
import { listed, placeOf, weddingEvents } from "@/config/weddingEvents";
import { Character } from "../characters/Character";
import { Flourish } from "../ornaments";
import { PalaceButton } from "../palace/pieces";
import { FilmStill } from "../ui/scroll-film";
import { Seal } from "./Ganesha";
import { Toran } from "./Toran";

const { couple, invitation } = wedding;
/** The ceremonies of the wedding day itself, for the last line of the card. */
const day = weddingEvents.filter((e) => e.date === wedding.date.slice(0, 10) && e.place && !e.tentative);
const where = day.length && day.every((e) => e.place === day[0].place) ? { what: listed(day.map((e) => e.name)), at: placeOf(day[0]).short } : null;

/**
 * The invitation itself. It comes out of the palace doorway as a closed gatefold with the medallion for a seal, the
 * covers open, the seal rises to the head of the card, and the words arrive line by line. Gate.tsx runs the movement.
 * `out`: the doors have been opened, so the couple may take their places beside it.
 */
export function InvitationCard({ ref, out, draw, onEnter }: { ref: Ref<HTMLDivElement>; out: boolean; draw?: "wait" | "go"; onEnter: () => void }) {
  return (
    <div className="inv">
      <div className="inv-court" aria-hidden><FilmStill name="arrival" still="first" /><i /></div>
      <div className="inv-rays" aria-hidden />
      <div className="inv-stage" inert={!out}>
        <article ref={ref} tabIndex={-1} className="inv-card" aria-labelledby="inv-names" aria-describedby="inv-words">
          <i className="inv-shadow" aria-hidden />
          <i className="inv-paper" aria-hidden />
          <Toran />
          <div className="inv-words" id="inv-words">
            <div className="inv-pray" lang="sa">
              <p className="inv-line inv-shlok">{invitation.shlok}</p>
              <p className="inv-line inv-mantra">{invitation.mantra.map((l) => <span key={l}>{l}</span>)}</p>
            </div>
            <div className="inv-ask">
              <p className="inv-line inv-blessing">{invitation.blessing}</p>
              <p className="inv-line inv-host">{invitation.host}</p>
              <p className="inv-line inv-request">{invitation.request}</p>
              <h2 className="inv-line inv-names" id="inv-names"><span>{couple.groom.name}</span> <span><i>&amp;</i> {couple.bride.name}</span></h2>
              <div className="inv-line inv-rule" aria-hidden><Flourish /></div>
              <p className="inv-line inv-date">{wedding.dateLabel}</p>
              {where && <p className="inv-line inv-where">{where.what} <span>{where.at}</span></p>}
            </div>
          </div>
          <div className="inv-covers" aria-hidden><span className="inv-cover inv-cover-l" /><span className="inv-cover inv-cover-r" /></div>
          <Seal className="inv-seal" draw={draw} />
          <div className="inv-enter"><PalaceButton look="maroon" onClick={(e) => { e.stopPropagation(); onEnter(); }}>{invitation.button}</PalaceButton></div>
        </article>
        {out && <div className="inv-people">
          <div className="inv-him"><Character who="groom" eager role="invitation" mood="greet" decorative /></div>
          <div className="inv-her"><Character who="bride" eager role="invitation" mood="greet" decorative /></div>
        </div>}
      </div>
    </div>
  );
}
