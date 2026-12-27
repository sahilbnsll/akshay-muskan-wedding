import { ArrivalPalaceScroll } from "@/components/ui/arrival-palace-scroll";
import { ResortScrollHero } from "@/components/ui/resort-scroll-hero";
import { Journey } from "@/components/journey/Journey";
import { Rehearsal } from "@/components/journey/Rehearsal";
import { CelebrationStage } from "@/components/sections/CelebrationStage";
import { Families } from "@/components/sections/Families";
import { Farewell } from "@/components/sections/Farewell";
import { Gate } from "@/components/sections/Gate";
import { GuideRoom } from "@/components/sections/GuideRoom";
import { PalaceGallery } from "@/components/sections/PalaceGallery";
import { Storybook } from "@/components/sections/Storybook";
import { FindUs } from "@/components/sections/VenueRooms";
import { Together } from "@/components/sections/Together";
import { WelcomeRoom } from "@/components/sections/WelcomeRoom";
import { WishLetter } from "@/components/sections/WishLetter";
import { WishWall } from "@/components/sections/WishWall";

/** The whole invitation is this one page: a single walk from the palace gate to the farewell. */
export default function Home() {
  return (
    <>
      <Gate />
      <Journey first="arrival:first">
        <ArrivalPalaceScroll next="hall" />
        <WelcomeRoom />
        <Storybook />
        <Families />
        <Together />
        <CelebrationStage />
        <ResortScrollHero next="court" />
        <FindUs />
        <PalaceGallery />
        <GuideRoom />
        <WishLetter />
        <WishWall />
        <Farewell />
      </Journey>
      <Rehearsal />
    </>
  );
}
