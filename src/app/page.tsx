import { Celebration } from "@/components/Celebration";
import { Events } from "@/components/Events";
import { Finale } from "@/components/Finale";
import { Gallery } from "@/components/Gallery";
import { Hero } from "@/components/Hero";
import { MusicToggle } from "@/components/MusicToggle";
import { Nav } from "@/components/Nav";
import { Opening } from "@/components/Opening";
import { RsvpSection } from "@/components/Rsvp";
import { SmoothScroll } from "@/components/SmoothScroll";
import { Story } from "@/components/Story";
import { Venue } from "@/components/Venue";

export default function Page() {
  return (
    <>
      <SmoothScroll />
      <Opening />
      <Nav />
      <main id="main" tabIndex={-1}>
        <Hero /><Story /><Events /><Celebration /><Gallery /><Venue /><RsvpSection /><Finale />
      </main>
      <MusicToggle />
    </>
  );
}
