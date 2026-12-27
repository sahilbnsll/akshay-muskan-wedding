import { wedding } from "@/config/wedding";
import { eventDate, heldAt, weddingEvents } from "@/config/weddingEvents";
import { CharacterGuide } from "../characters/CharacterGuide";
import { Heading } from "../palace/pieces";
import { Reveal } from "../palace/Reveal";
import { Room } from "../palace/Room";
import { PlacePanel } from "../rooms/PlacePanel";
import { daysAt } from "../rooms/places";
import { Tickets } from "../rooms/Tickets";

const { places } = wedding, other = daysAt("skyzza"), /** ceremonies whose place is not known yet */ homeless = weddingEvents.filter((e) => !e.place);

/** Both places side by side, and the ways to get there. */
export const FindUs = () => (
  <Room id="find-us" nav="venue" scene="court" label="find-title" after>
    <div className="wrap">
      <div className="center"><Heading id="find-title" title="Two places to find us"><p>Check which celebration you are coming to before you set out.</p></Heading></div>
      <Reveal className="places"><PlacePanel id="resort" /><PlacePanel id="skyzza" /></Reveal>
      {homeless.map((e) => <p key={e.id} className="places-more center">{e.date ? `The ${e.name} is on ${eventDate(e)}. Its place will be announced here.` : `Day and place of the ${e.name} will be announced here.`}</p>)}
      <h3 className="tickets-title" id="travel">{`Getting to ${places.resort.name}`}</h3>
      <Tickets />
      <CharacterGuide who="groom" look="lagan" mood="talk" role="venue">{`For the ${heldAt("resort")}, ask for ${places.resort.short}.${other ? ` On ${other}, we are at ${places.skyzza.name}.` : ""}`}</CharacterGuide>
    </div>
  </Room>
);
