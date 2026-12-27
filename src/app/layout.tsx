import type { Metadata, Viewport } from "next";
import { Anek_Devanagari, Anek_Latin, Kalnia, Pinyon_Script, Tiro_Devanagari_Hindi } from "next/font/google";
import { MusicToggle } from "@/components/MusicToggle";
import { PalaceFooter } from "@/components/PalaceFooter";
import { PalaceNavigation } from "@/components/PalaceNavigation";
import { Speaker } from "@/components/palace/Switches";
import { SmoothScroll } from "@/components/SmoothScroll";
import { wedding } from "@/config/wedding";
import "./globals.css";
import "./ui.css";
import "./stage.css";
import "./opening.css";
import "./rooms.css";
import "./celebrations.css";
import "./venue.css";
import "./journey.css";
import "./evening.css";

const serif = Kalnia({ weight: ["300", "400", "500"], subsets: ["latin"], variable: "--f-serif", display: "swap" });
const hindi = Tiro_Devanagari_Hindi({ weight: "400", style: ["normal", "italic"], subsets: ["latin", "devanagari"], variable: "--f-hindi", display: "swap" });
const sans = Anek_Latin({ subsets: ["latin"], variable: "--f-sans", display: "swap" });
/** For the page in Hindi. Not fetched before somebody asks for it. */
const anek = Anek_Devanagari({ subsets: ["devanagari"], variable: "--f-anek", display: "swap", preload: false });
const script = Pinyon_Script({ weight: "400", subsets: ["latin"], variable: "--f-script", display: "swap" });

const { share } = wedding;
export const metadata: Metadata = {
  metadataBase: new URL(share.url), alternates: { canonical: "/" },
  title: { default: share.title, template: `%s | ${wedding.couple.groom.name} & ${wedding.couple.bride.name}` },
  description: share.description,
  openGraph: { type: "website", url: "/", title: share.title, description: share.description, locale: "en_IN", images: [{ url: share.image, width: 1200, height: 630, alt: share.title }] },
  twitter: { card: "summary_large_image", title: share.title, description: share.description, images: [share.image] },
};
export const viewport: Viewport = { themeColor: "#5a1522", width: "device-width", initialScale: 1, viewportFit: "cover" };

/** Runs before anything is painted, so neither the light nor the language a guest chose earlier flickers. */
const EARLY = `try{var d=document.documentElement,q=new URLSearchParams(location.search).get("lang"),l=q||localStorage.getItem("palace:lang");if(localStorage.getItem("palace:tone")==="evening")d.dataset.tone="evening";if(l==="hi")d.dataset.lang="hi"}catch(e){}`;

const jsonLd = {
  "@context": "https://schema.org", "@type": "Event", name: `The Wedding of ${wedding.couple.groom.name} & ${wedding.couple.bride.name}`, startDate: wedding.date.slice(0, 10),
  location: { "@type": "Place", name: wedding.venue.name, address: wedding.venue.full }, description: share.description,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${serif.variable} ${hindi.variable} ${sans.variable} ${script.variable} ${anek.variable}`}>
      <body>
        <script dangerouslySetInnerHTML={{ __html: EARLY }} />
        <noscript><style>{`#gate{display:none!important}[data-beat],.facts3 li{opacity:1!important;transform:none!important}.film{height:100svh!important}.film-beat:not([data-open]),.film-names{display:none}`}</style></noscript>
        <a href="#main" className="skip">Skip to content</a>
        <SmoothScroll />
        <PalaceNavigation />
        <main id="main" tabIndex={-1}>{children}</main>
        <PalaceFooter />
        <MusicToggle />
        <Speaker />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      </body>
    </html>
  );
}
