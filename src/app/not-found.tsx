import { WeddingCharacters } from "@/components/characters/WeddingCharacters";
import { Heading, Lantern, PalaceLink } from "@/components/palace/pieces";
import { Scenery } from "@/components/palace/Room";

export default function NotFound() {
  return (
    <section className="lost tone-light">
      <Scenery name="court" eager />
      <Lantern className="swing lost-lamp" /><Lantern className="swing lost-lamp" />
      <div className="lost-text"><Heading as="h1" title="This room is locked"><p>We could not find that page. The celebration is this way.</p></Heading><PalaceLink href="/">Back to the palace gate</PalaceLink></div>
      <WeddingCharacters mood="glance" eager />
    </section>
  );
}
