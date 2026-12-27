import { Phone } from "lucide-react";
import { wedding } from "@/config/wedding";
import { CharacterGuide } from "../characters/CharacterGuide";
import { Heading, PalaceAnchor } from "../palace/pieces";
import { Reveal } from "../palace/Reveal";
import { Room } from "../palace/Room";
import { Programme } from "../rooms/Programme";
import { Questions } from "../rooms/Questions";

const { contact } = wedding;

/** The programme by day and place, who to call and the questions guests always ask. */
export const GuideRoom = () => (
  <Room id="guide" nav="guide" scene="bhaat" label="guide-title">
    <div className="wrap">
      <div className="center"><Heading id="guide-title" title="Guest Guide" hindi="अतिथि देवो भव"><p>All the dates and answers in one place, so nobody has to scroll back through the family group.</p></Heading></div>
      <Reveal className="guide-sheets">
        <Programme />
        <div className="asked">
          <h3 id="faq">Good questions</h3>
          <Questions />
          {contact.phone && <div className="asked-call"><Phone aria-hidden size={22} /><p><b>Still wondering?</b> {contact.name}</p><PalaceAnchor href={`tel:${contact.phone.replace(/[^\d+]/g, "")}`} target={undefined}>{contact.phone}</PalaceAnchor></div>}
        </div>
      </Reveal>
      <CharacterGuide who="bride" look="haldi" side="right" mood="talk" role="guest">For the Haldi, wear something you will not mind turning yellow. You have been warned.</CharacterGuide>
    </div>
  </Room>
);
