import { wedding } from "@/config/wedding";
import { heldAt } from "@/config/weddingEvents";
import { CharacterGuide } from "../characters/CharacterGuide";
import { Heading } from "../palace/pieces";
import { Reveal } from "../palace/Reveal";
import { Room } from "../palace/Room";
import { VenueModel } from "../palace/VenueModel";
import { VenuePhotos } from "../palace/VenuePhotos";
import { PlacePanel } from "../rooms/PlacePanel";
import { daysAt } from "../rooms/places";
import { Tickets } from "../rooms/Tickets";

const { places } = wedding, other = daysAt("skyzza");

/** The real resort: a model to turn and the photographs it was built from. */
export const LookAround = () => (
  <Room id="look-around" nav="venue" scene="hall" label="look-title" after>
    <div className="wrap center">
      <Heading id="look-title" title="Look around before you arrive"><p>{places.resort.name} is home to our {heldAt("resort")}. Turn it to see the lawn, the porch and the tower.</p></Heading>
      <VenueModel />
      <VenuePhotos />
    </div>
  </Room>
);

/** Both places side by side, and the ways to get there. */
export const FindUs = () => (
  <Room id="find-us" nav="venue" scene="court" label="find-title">
    <div className="wrap">
      <div className="center"><Heading id="find-title" title="Two places to find us"><p>Check which celebration you are coming to before you set out.</p></Heading></div>
      <Reveal className="places"><PlacePanel id="resort" /><PlacePanel id="skyzza" /></Reveal>
      <h3 className="tickets-title" id="travel">Getting to {places.resort.name}</h3>
      <Tickets />
      <CharacterGuide who="groom" look="lagun" mood="talk">For the {heldAt("resort")}, ask for {places.resort.short}.{other && <> On {other}, we are at {places.skyzza.name}.</>}</CharacterGuide>
    </div>
  </Room>
);
