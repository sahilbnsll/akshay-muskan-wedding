import type { Metadata, Viewport } from "next";
import { Anek_Latin, Pinyon_Script, Rozha_One } from "next/font/google";
import { wedding } from "@/config/wedding";
import "./globals.css";

const serif = Rozha_One({ weight: "400", subsets: ["latin", "devanagari"], variable: "--f-serif", display: "swap" });
const sans = Anek_Latin({ subsets: ["latin"], variable: "--f-sans", display: "swap" });
const script = Pinyon_Script({ weight: "400", subsets: ["latin"], variable: "--f-script", display: "swap" });

const { share } = wedding;
export const metadata: Metadata = {
  metadataBase: new URL(share.url),
  title: share.title,
  description: share.description,
  alternates: { canonical: "/" },
  openGraph: { type: "website", url: "/", title: share.title, description: share.description, locale: "en_IN", images: [{ url: share.image, width: 1200, height: 630, alt: share.title }] },
  twitter: { card: "summary_large_image", title: share.title, description: share.description, images: [share.image] },
};
export const viewport: Viewport = { themeColor: "#5a1522", width: "device-width", initialScale: 1 };

const jsonLd = {
  "@context": "https://schema.org", "@type": "Event", name: `The Wedding of ${wedding.couple.groom.name} & ${wedding.couple.bride.name}`, startDate: wedding.date.slice(0, 10),
  location: { "@type": "Place", name: wedding.venue.name, address: wedding.venue.full }, description: share.description,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable} ${script.variable}`}>
      <body>
        <noscript><style>{`#opening{display:none!important}`}</style></noscript>
        {children}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      </body>
    </html>
  );
}
